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
