// DEL-10. Standalone disposable lab, never connects to a configured provider.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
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

  // A lost issuance response leaves no accessor at the caller. Restrict
  // enumeration to this throwaway process. Never grant it to a Worker.
  const orphanOrder = randomUUID();
  const lost = await api("auth/token/create", {
    policies: ["fixture"],
    ttl: "30s",
    renewable: false,
    no_default_policy: true,
    meta: { order: orphanOrder },
  });
  assert(lost.ok);
  await lost.body.cancel();
  // Metadata alone does not make issuance idempotent. Exercise the
  // duplicate explicitly and compensate every match, not just the first.
  const duplicate = await api("auth/token/create", {
    policies: ["fixture"],
    ttl: "30s",
    renewable: false,
    no_default_policy: true,
    meta: { order: orphanOrder },
  });
  assert(duplicate.ok);
  await duplicate.body.cancel();
  async function discover(orderId) {
    const listing = await api("auth/token/accessors?list=true");
    assert(listing.ok);
    const matches = [];
    for (const accessor of (await listing.json()).data.keys) {
      const lookup = await api("auth/token/lookup-accessor", { accessor });
      assert(lookup.ok);
      const { data } = await lookup.json();
      if (data.meta?.order === orderId) matches.push(accessor);
    }
    return matches;
  }
  async function compensate(orderId) {
    for (const accessor of await discover(orderId)) {
      assert((await api("auth/token/revoke-accessor", { accessor })).ok);
    }
    assert.equal((await discover(orderId)).length, 0);
  }
  assert.equal((await discover(orphanOrder)).length, 2);
  await compensate(orphanOrder);
  await compensate(orphanOrder);
  assert(await probe());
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
  assert.equal((await discover(id)).length, 1);
  await compensate(id);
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
