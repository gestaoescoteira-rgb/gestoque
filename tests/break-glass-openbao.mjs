// DEL-10. Standalone disposable lab, never connects to a configured provider.
import assert from "node:assert/strict";
import { spawn, fork } from "node:child_process";
import { readFile } from "node:fs/promises";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import process from "node:process";
import { setTimeout as delay } from "node:timers/promises";

const local = createServer();
local.listen(0, "127.0.0.1");
await once(local, "listening");
const address = "127.0.0.1:" + local.address().port;
await new Promise((done) => local.close(done));
const home = await mkdtemp(join(tmpdir(), "gestoque-bao-"));
const server = spawn(
  resolve(process.argv[2]),
  ["server", "-dev", "-dev-no-store-token", "-dev-listen-address=" + address],
  {
    cwd: home,
    windowsHide: true,
    stdio: ["ignore", "pipe", "ignore"],
    env: {
      HOME: home,
      USERPROFILE: home,
      TMPDIR: home,
      TEMP: home,
      TMP: home,
      SystemRoot: process.env.SystemRoot,
    },
  },
);
const closed = once(server, "close");
let root;
let output = "";
server.stdout.on("data", (data) => {
  if (root) return;
  output += data.toString();
  root = /Root Token:\s*(\S+)\r?\n/.exec(output)?.[1];
  if (root) output = "";
});
async function api(path, body, token = root) {
  assert(token);
  return fetch("http://" + address + "/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: { "X-Vault-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(4000),
  });
}
async function exercise() {
  const id = randomUUID();
  const path = "secret/data/" + id;
  const marker = randomUUID();
  assert((await api(path, { data: { marker }, options: { cas: 0 } })).ok);
  assert.equal(
    (await api(path, { data: { marker: "duplicate" }, options: { cas: 0 } })).status,
    400,
  );
  assert(
    (
      await api("sys/policies/acl/fixture", {
        policy: 'path "' + path + '" { capabilities = ["read"] }',
      })
    ).ok,
  );
  const order = await api("auth/token/create", {
    policies: ["fixture"],
    ttl: "30s",
    explicit_max_ttl: "30s",
    renewable: false,
    no_default_policy: true,
    meta: { order: id },
  });
  assert.equal(order.status, 200);
  const { auth } = await order.json();
  assert(auth.lease_duration > 0 && auth.lease_duration <= 30 && !auth.renewable);
  // Only the lab intermediary sees the disposable token and marker.
  const probe = async () => {
    const response = await api(path, undefined, auth.client_token);
    return response.ok && (await response.json()).data.data.marker === marker;
  };
  assert(await probe());
  assert.equal((await api("secret/data/other", undefined, auth.client_token)).status, 403);
  assert.equal((await api(path, { data: {} }, auth.client_token)).status, 403);
  console.log("Isolated custody: bounded read, resource isolation, no write, duplicate refused");

  // Root is confined to isolated fixture provisioning and independent assertions.
  async function identity(name, policy, orderId) {
    assert((await api("sys/policies/acl/" + name, { policy })).ok);
    const response = await api("auth/token/create", {
      policies: [name],
      ttl: "90s",
      renewable: false,
      no_default_policy: true,
      meta: { order: orderId },
    });
    assert.equal(response.status, 200);
    return (await response.json()).auth;
  }
  const worker = await identity("worker", 'path "*" { capabilities=["deny"] }', id);
  const lookup = "auth/token/lookup-accessor",
    revoke = "auth/token/revoke-accessor";
  async function setup() {
    const key = randomUUID();
    assert(
      (
        await api("auth/token/roles/" + key, {
          allowed_policies: ["fixture"],
          orphan: false,
          renewable: false,
          token_explicit_max_ttl: 30,
        })
      ).ok,
    );
    const issuer = await identity(
      "issuer-" + key,
      'path "auth/token/create/' +
        key +
        '" { capabilities=["update"] }\npath "auth/token/lookup-self" { capabilities=["read"] }',
      key,
    );
    const accessor = issuer.accessor;
    const policy = [lookup, revoke]
      .map(
        (endpoint) =>
          'path "' +
          endpoint +
          '" { capabilities=["update"] allowed_parameters={ "accessor" = ["' +
          accessor +
          '"] } }',
      )
      .join("\n");
    const closer = await identity("closer-" + key, policy, key);
    for (const token of [worker.client_token, issuer.client_token, closer.client_token]) {
      for (const endpoint of ["auth/token/accessors?list=true", path]) {
        assert.equal((await api(endpoint, undefined, token)).status, 403);
      }
      for (const endpoint of [lookup, revoke]) {
        assert.equal((await api(endpoint, { accessor: auth.accessor }, token)).status, 403);
      }
      assert.equal((await api("auth/token/create", {}, token)).status, 403);
    }
    assert.equal((await api("auth/token/create/" + key, {}, worker.client_token)).status, 403);
    assert.equal((await api(revoke, { accessor }, worker.client_token)).status, 403);
    const bind = (token) => ({ id: key, accessor, port: Number(address.split(":")[1]), token });
    return {
      issue: { ...bind(issuer.client_token), action: "issue" },
      close: { ...bind(closer.client_token), action: "close" },
    };
  }
  async function run(input, interrupt) {
    const child = fork(new URL("./break-glass-broker.mjs", import.meta.url), [], {
      cwd: home,
      env: { SystemRoot: process.env.SystemRoot },
      silent: true,
      timeout: 10000,
    });
    let result;
    const exit = once(child, "exit");
    child.on("message", (message) => {
      if (typeof message !== "string") {
        result = message;
        return;
      }
      if (message === interrupt) {
        result = { state: "INTERRUPTED", accessGranted: false };
        child.kill();
      } else child.send("continue");
    });
    child.send(input);
    await exit;
    assert.equal(result?.accessGranted, false);
    return result.state;
  }
  const { issue, close } = await setup();
  const states = await Promise.all(Array.from({ length: 5 }, () => run(issue)));
  assert.deepEqual(states.sort(), ["BLOCKED", "BLOCKED", "BLOCKED", "BLOCKED", "RECORDED"]);
  const receipt = JSON.parse(await readFile(join(home, issue.id + ".receipt"), "utf8"));
  assert.equal((await api(lookup, receipt)).status, 200);
  assert.equal(await run({ ...close, token: worker.client_token }), "UNKNOWN");
  assert.equal(await run({ ...close, accessor: auth.accessor }), "UNKNOWN");
  assert.equal((await api(lookup, receipt)).status, 200);
  assert.equal(await run(issue), "BLOCKED");
  assert.equal(await run(close, "REVOKED"), "INTERRUPTED");
  assert.equal(await run(close), "CLOSED");
  assert.equal((await api(lookup, receipt)).status, 400);
  assert.equal(await run(issue), "BLOCKED");
  for (const stage of ["CLAIMED", "SENT"]) {
    const attempt = await setup();
    assert.equal(await run(attempt.issue, stage), "INTERRUPTED");
    assert.equal(await run(attempt.issue), "BLOCKED");
    assert.equal(await run(attempt.close), "CLOSED");
    assert.equal(await run(attempt.close), "CLOSED");
    assert.equal(await run(attempt.issue), "BLOCKED");
    assert.equal(
      (await api("auth/token/create/" + attempt.issue.id, {}, attempt.issue.token)).status,
      403,
    );
    assert(await probe());
  }
  console.log(
    "Single durable claim, restart recovery, restricted subtree revocation and closure verified",
  );
  const temporary = await api("auth/token/create", {
    policies: ["fixture"],
    ttl: "3s",
    explicit_max_ttl: "3s",
    renewable: false,
    no_default_policy: true,
    meta: { order: randomUUID() },
  });
  assert(temporary.ok);
  const transient = (await temporary.json()).auth.client_token;
  assert.equal((await api(path, undefined, transient)).status, 200);
  await delay(4100);
  assert.equal((await api(path, undefined, transient)).status, 403);
  assert((await api("auth/token/revoke-accessor", { accessor: auth.accessor })).ok);
  assert.equal((await api(path, undefined, auth.client_token)).status, 403);
  // Persist a terminal reference and reject stale retries by KV version.
  assert((await api(path, { options: { cas: 1 }, data: { closed: true } })).ok);
  assert.equal((await api(path, { options: { cas: 1 }, data: { marker } })).status, 400);
  const terminal = await api(path);
  assert.deepEqual((await terminal.json()).data.data, { closed: true });
  console.log(
    "Lost response reconciled, repeat compensation safe, revoked access denied, stale update rejected",
  );
}
try {
  for (let n = 0; !root && n < 150 && server.exitCode === null; n++) await delay(100);
  assert(root, "Isolated OpenBao did not initialize");
  await exercise();
} finally {
  server.kill();
  await closed;
  await rm(home, { recursive: true, force: true });
}
