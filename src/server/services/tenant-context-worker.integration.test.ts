import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../../server";
import {
  OperationAuthorizationDenied,
  requireOperationAuthorization,
} from "./operation-authorization.server";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const appUrl = "postgresql://gestoque_app:ci_app_only_password@127.0.0.1:5432/gestoque_ci";
const env = {
  HYPERDRIVE: { connectionString: appUrl },
  SUPABASE_URL: "https://fixture.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_fixture",
};
const endpoint = "https://gestoque.test/api/tenant-context";
const actorId = randomUUID();
const otherIdentityId = randomUUID();
const prefix = "ci-worker-" + randomUUID();
const tenant = prefix + "-active";
const switchTenant = prefix + "-switch";
const otherTenant = prefix + "-other";
const inactiveTenant = prefix + "-inactive";
const expiredTenant = prefix + "-expired";
const actorToken = "Bearer fixture.actor.token";
const otherToken = "Bearer fixture.other.token";
const unknownIdentityToken = "Bearer fixture.unidentified.token";

async function adminQuery(statement: string, parameters: unknown[]) {
  if (process.env["TEST_DATABASE_URL"] !== adminUrl) {
    throw new Error("Disposable PostgreSQL database required");
  }
  const client = new Client({ connectionString: adminUrl });
  try {
    await client.connect();
    return await client.query(statement, parameters);
  } finally {
    await client.end();
  }
}

const providerFetch = vi.fn<typeof fetch>(async (url, options) => {
  expect(String(url)).toBe(env.SUPABASE_URL + "/auth/v1/user");
  const headers = new Headers(options?.headers);
  expect(headers.get("apikey")).toBe(env.SUPABASE_PUBLISHABLE_KEY);
  const token = headers.get("authorization");
  if (token === actorToken) return Response.json({ id: actorId, is_anonymous: false });
  if (token === otherToken) return Response.json({ id: otherIdentityId, is_anonymous: false });
  if (token === unknownIdentityToken) return Response.json({ is_anonymous: false });
  return new Response(null, { status: 401 });
});

function requestContext(
  body: { tenantId: string; userId?: string },
  authorization: string | null = actorToken,
  extraHeaders?: HeadersInit,
) {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json");
  if (authorization !== null) headers.set("authorization", authorization);
  return worker.fetch(
    new Request(endpoint, { method: "POST", headers, body: JSON.stringify(body) }),
    env,
    undefined,
  );
}

async function expectDenied(response: Response, status: 400 | 403 | 405 = 403) {
  expect(response.status).toBe(status);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.text()).toBe("");
}

async function expectContext(response: Response, tenantId: string) {
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const body: unknown = await response.json();
  expect(body).toEqual({ tenantId });
  return body;
}

describe("Worker tenant context with PostgreSQL", () => {
  beforeAll(async () => {
    await adminQuery(
      `INSERT INTO gestoque_stock.tenant_memberships
         (identity_id, tenant_id, status, valid_from, valid_until, granted_by_identity_id)
       VALUES
         ($1::uuid, $3, 'active', now() - interval '1 hour', now() + interval '1 hour', $1::uuid),
         ($1::uuid, $4, 'active', NULL, NULL, $1::uuid),
         ($2::uuid, $5, 'active', NULL, NULL, $1::uuid),
         ($1::uuid, $6, 'inactive', NULL, NULL, $1::uuid),
         ($1::uuid, $7, 'active', now() - interval '2 hours', now() - interval '1 hour', $1::uuid)`,
      [actorId, otherIdentityId, tenant, switchTenant, otherTenant, inactiveTenant, expiredTenant],
    );
  });

  afterAll(async () => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl) return;
    await adminQuery(
      "DELETE FROM gestoque_stock.tenant_memberships WHERE identity_id = ANY($1::uuid[])",
      [[actorId, otherIdentityId]],
    );
  });

  beforeEach(() => {
    providerFetch.mockClear();
    vi.stubGlobal("fetch", providerFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects other methods and advertises POST without authenticating", async () => {
    const response = await worker.fetch(
      new Request(endpoint, { method: "GET", headers: { authorization: actorToken } }),
      env,
      undefined,
    );
    expect(response.headers.get("allow")).toBe("POST");
    await expectDenied(response, 405);
    expect(providerFetch).not.toHaveBeenCalled();
  });

  it.each([
    { name: "missing body", body: null, status: 403 },
    { name: "invalid JSON", body: "{", status: 403 },
    { name: "missing tenantId even with a Tenant header", body: "{}", status: 400 },
    { name: "blank tenantId", body: JSON.stringify({ tenantId: "  " }), status: 400 },
    { name: "non-string tenantId", body: JSON.stringify({ tenantId: 42 }), status: 400 },
  ] as const)("rejects $name without authenticating", async ({ body, status }) => {
    const response = await worker.fetch(
      new Request(endpoint, {
        method: "POST",
        headers: {
          authorization: actorToken,
          "content-type": "application/json",
          "x-tenant-id": tenant,
        },
        body,
      }),
      env,
      undefined,
    );
    await expectDenied(response, status);
    expect(providerFetch).not.toHaveBeenCalled();
  });

  it("returns only the requested context for a verified identity with a current membership", async () => {
    const context = await expectContext(await requestContext({ tenantId: tenant }), tenant);
    expect(providerFetch).toHaveBeenCalledTimes(1);
    expect(() => requireOperationAuthorization(context)).toThrow(OperationAuthorizationDenied);
  });

  it.each([
    ["absent", otherTenant],
    ["inactive", inactiveTenant],
    ["expired", expiredTenant],
  ])("denies an authenticated identity with an %s membership", async (_kind, tenantId) => {
    await expectDenied(await requestContext({ tenantId }));
    expect(providerFetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["missing token", null, 0],
    ["malformed token", "Bearer malformed", 0],
    ["rejected token", "Bearer fixture.invalid.token", 1],
    ["unidentified identity", unknownIdentityToken, 1],
  ] as const)("denies %s", async (_kind, authorization, calls) => {
    await expectDenied(await requestContext({ tenantId: tenant }, authorization));
    expect(providerFetch).toHaveBeenCalledTimes(calls);
  });

  it("uses the token identity even when the request claims another user's identity", async () => {
    await expectContext(await requestContext({ tenantId: otherTenant }, otherToken), otherTenant);
    await expectDenied(
      await requestContext({ tenantId: otherTenant, userId: otherIdentityId }, actorToken, {
        "x-user-id": otherIdentityId,
      }),
    );
  });

  it("keeps the requested Tenant separate from context advertised in headers", async () => {
    await expectContext(
      await requestContext({ tenantId: tenant }, actorToken, { "x-tenant-id": otherTenant }),
      tenant,
    );
    await expectDenied(
      await requestContext({ tenantId: otherTenant }, actorToken, { "x-tenant-id": tenant }),
    );
  });

  it("revalidates explicit Tenant changes against current PostgreSQL membership", async () => {
    await expectContext(await requestContext({ tenantId: tenant }), tenant);
    await expectContext(await requestContext({ tenantId: switchTenant }), switchTenant);
    await adminQuery(
      "UPDATE gestoque_stock.tenant_memberships SET status = 'inactive' WHERE identity_id = $1 AND tenant_id = $2",
      [actorId, switchTenant],
    );
    await expectContext(await requestContext({ tenantId: tenant }), tenant);
    await expectDenied(await requestContext({ tenantId: switchTenant }));
    expect(providerFetch).toHaveBeenCalledTimes(4);
  });
});
