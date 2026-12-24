import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createClientRpc } from "@tanstack/react-start/client-rpc";
import { runWithStartContext } from "@tanstack/start-storage-context";
import { Client } from "pg";

// Run against the existing production preview. Resolve IDs from this build only.
const origin = "http://127.0.0.1:8787";
process.env.TSS_SERVER_FN_BASE = origin + "/_serverFn/";
const assets = "dist/server/assets";
const ids = new Map();
for (const file of readdirSync(assets).filter((name) => name.endsWith(".js"))) {
  const code = readFileSync(assets + "/" + file, "utf8");
  for (const [, id, name] of code.matchAll(
    /id:\s*"([^"]+)",\s*name:\s*"(\w+)",\s*filename:\s*"src\/domain\/tenant\/tenant\.functions\.ts"/g,
  )) {
    ids.set(name, id);
  }
}

const demos = [
  { id: "tenant-demo-001", name: "Grupo Escoteiro de Demonstração A" },
  { id: "tenant-demo-002", name: "Grupo Escoteiro de Demonstração B" },
];

function call(name, method, data, context, crossSite = false) {
  assert.ok(ids.has(name), "Missing compiled RPC metadata for " + name);
  const rpc = createClientRpc(ids.get(name));
  // Supply empty client options in Node. The Worker handles all server logic.
  return runWithStartContext({ startOptions: {} }, () =>
    rpc({
      method,
      data,
      context,
      headers: crossSite
        ? { origin: "https://unrelated.invalid", "sec-fetch-site": "cross-site" }
        : { origin },
      async fetch(url, options) {
        assert.equal(new URL(url).origin, origin);
        assert.equal(options.headers.has("authorization"), false);
        const response = await fetch(url, { ...options, redirect: "error" });
        assert.equal(response.headers.has("set-cookie"), false);
        assert.equal(response.status, crossSite ? 403 : 200, name);
        return response;
      },
    }),
  );
}

function checkPublic(reply, expected) {
  assert.deepEqual(
    { ...reply, context: { ...reply.context } },
    { result: expected, error: undefined, context: {} },
  );
}

const connectionString = process.env.TEST_DATABASE_URL;
assert.match(
  connectionString,
  /^postgresql:\/\/ci_user:ci_only_password@127\.0\.0\.1:\d+\/gestoque_ci$/,
);
assert.equal(
  connectionString,
  process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE,
);
const db = new Client({ connectionString });
const identity = randomUUID();
const tenantId = "ci-preview-" + randomUUID();
async function accessState() {
  const { rows } = await db.query(
    `SELECT (SELECT count(*) FROM gestoque_stock.tenant_memberships) AS memberships,
            (SELECT count(*) FROM gestoque_stock.membership_profiles) AS profiles,
            (SELECT count(*) FROM gestoque_stock.operation_grants) AS grants,
            (SELECT count(*) FROM gestoque_stock.audit_events
             WHERE action='establish_tenant_context' AND result='succeeded') AS contexts`,
  );
  return rows[0];
}

await db.connect();
try {
  await db.query(
    `INSERT INTO gestoque_stock.tenant_memberships
       (identity_id, tenant_id, status, granted_by_identity_id) VALUES ($1,$2,'active',$1)`,
    [identity, tenantId],
  );
  const before = await accessState();
  const claims = { tenantId, userId: identity, profile: "administracao_grupo", dataScope: "S2" };
  const lookup = "getDemoTenantByIdFn";
  for (const [name, method, data, expected] of [
    ["getDefaultDemoTenantFn", "GET", undefined, demos[0]],
    ["listDemoTenantsFn", "GET", undefined, demos],
    [lookup, "POST", { tenantId: demos[0].id }, demos[0]],
  ]) {
    checkPublic(await call(name, method, data), expected);
    await assert.rejects(call(name, method, data, undefined, true), /Forbidden/);
    console.log(name, "public response verified, cross-site request denied");
  }
  checkPublic(await call(lookup, "POST", { ...claims, tenantId: demos[1].id }, claims), demos[1]);
  checkPublic(await call("listDemoTenantsFn", "GET", claims, claims), demos);
  checkPublic(await call("getDefaultDemoTenantFn", "GET", claims, claims), demos[0]);
  for (const id of [tenantId, randomUUID(), "", null, [demos[0].id]]) {
    const reply = await call(lookup, "POST", { tenantId: id }, claims);
    assert.equal(reply.result, undefined);
    assert.ok(reply.error instanceof Error);
    assert.equal(
      reply.error.message,
      typeof id === "string" && id
        ? "The requested fictional Tenant was not found in the database."
        : "A valid fictional Tenant ID is required.",
    );
    assert.deepEqual(Object.keys(reply.context), []);
  }
  for (const id of [tenantId, ...demos.map((demo) => demo.id)]) {
    const response = await fetch(origin + "/api/tenant-context", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ ...claims, tenantId: id }),
      redirect: "error",
    });
    assert.equal(response.status, 403);
    assert.equal(await response.text(), "");
    assert.equal(response.headers.has("set-cookie"), false);
  }
  assert.deepEqual(await accessState(), before);
  console.log("Non-demo lookups denied, authenticated route isolated, access counts unchanged");
} finally {
  try {
    await db.query(
      "DELETE FROM gestoque_stock.tenant_memberships WHERE identity_id=$1 AND tenant_id=$2",
      [identity, tenantId],
    );
  } finally {
    await db.end();
  }
}
