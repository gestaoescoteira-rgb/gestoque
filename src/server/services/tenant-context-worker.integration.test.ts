import { sessionFixture } from "../data/session.fixture";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../../server";
import { resolveTenantContextFromRequest } from "./tenant-context-request.server";
import { findActiveTenantMembership } from "../data/tenant-membership-postgres.server";
import { listMembershipProfiles } from "../data/membership-profiles.server";
import { hasCurrentOperationGrantInTransaction } from "../data/operation-grants.server";
import { getDefaultDemoTenant, getDemoTenantById, listDemoTenants } from "./tenant-service";
import {
  OperationAuthorizationDenied,
  requireOperationAuthorization,
} from "./operation-authorization.server";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const appUrl = "postgresql://gestoque_app:ci_app_only_password@127.0.0.1:5432/gestoque_ci";
const auditUrl = "postgresql://ci_audit_context:ci_audit_only_password@127.0.0.1:5432/gestoque_ci";
const env = {
  HYPERDRIVE: { connectionString: appUrl },
  AUDIT_HYPERDRIVE: { connectionString: auditUrl },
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
const sid = randomUUID(),
  otherSid = randomUUID();
const actorToken = "Bearer " + sessionFixture(actorId, sid);
const otherToken = "Bearer " + sessionFixture(otherIdentityId, otherSid);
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
  bindings: unknown = env,
) {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json");
  if (authorization !== null) headers.set("authorization", authorization);
  return worker.fetch(
    new Request(endpoint, { method: "POST", headers, body: JSON.stringify(body) }),
    bindings,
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
    await adminQuery("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2),($3,$4)", [
      sid,
      actorId,
      otherSid,
      otherIdentityId,
    ]);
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
    await adminQuery("DELETE FROM auth.sessions WHERE id IN ($1,$2)", [sid, otherSid]);
    await adminQuery(
      "DELETE FROM gestoque_stock.audit_events WHERE actor_identity_id = ANY($1::uuid[])",
      [[actorId, otherIdentityId]],
    );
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
    const membership = await adminQuery(
      "SELECT id FROM gestoque_stock.tenant_memberships WHERE identity_id = $1 AND tenant_id = $2",
      [actorId, tenant],
    );
    const events = await adminQuery(
      "SELECT * FROM gestoque_stock.audit_events WHERE actor_identity_id = $1 AND tenant_id = $2",
      [actorId, tenant],
    );
    expect(events.rows).toEqual([
      {
        id: expect.any(String),
        occurred_at: expect.any(Date),
        actor_identity_id: actorId,
        tenant_id: tenant,
        entity_type: "tenant_membership",
        entity_id: membership.rows[0].id,
        action: "establish_tenant_context",
        result: "succeeded",
      },
    ]);
  });

  it.each([
    ["absent", otherTenant],
    ["inactive", inactiveTenant],
    ["expired", expiredTenant],
  ])("denies an authenticated identity with an %s membership", async (_kind, tenantId) => {
    await expectDenied(await requestContext({ tenantId }));
    expect(providerFetch).toHaveBeenCalledTimes(1);
    const events = await adminQuery(
      "SELECT * FROM gestoque_stock.audit_events WHERE actor_identity_id = $1 AND tenant_id = $2",
      [actorId, tenantId],
    );
    expect(events.rows).toEqual([
      {
        id: expect.any(String),
        occurred_at: expect.any(Date),
        actor_identity_id: actorId,
        tenant_id: tenantId,
        entity_type: "tenant_membership",
        entity_id: null,
        action: "establish_tenant_context",
        result: "denied",
      },
    ]);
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

  it("keeps the verified UUID consistent with PostgreSQL and reauthenticates the next request", async () => {
    const tenantId = prefix + "-canonical";
    await adminQuery(
      `INSERT INTO gestoque_stock.tenant_memberships
         (identity_id, tenant_id, status, granted_by_identity_id)
       VALUES ($1, $2, 'active', $1)`,
      [actorId, tenantId],
    );
    const request = new Request(endpoint, { headers: { authorization: actorToken } });
    providerFetch.mockResolvedValueOnce(
      Response.json({ id: actorId.toUpperCase(), is_anonymous: false }),
    );
    const context = await resolveTenantContextFromRequest(request, env, tenantId);
    expect(context.identity.userId).toBe(context.membership.identityId);
    expect(context.identity.userId).toBe(actorId);
    providerFetch.mockRejectedValueOnce(new Error("Provider unavailable"));
    await expectDenied(await requestContext({ tenantId }));
    expect(providerFetch).toHaveBeenCalledTimes(2);
    const events = await adminQuery(
      "SELECT actor_identity_id, result FROM gestoque_stock.audit_events WHERE tenant_id=$1",
      [tenantId],
    );
    expect(events.rows).toEqual([{ actor_identity_id: actorId, result: "succeeded" }]);
  });

  it("does not resolve a different Tenant through lossy UTF-8 conversion", async () => {
    const tenantId = prefix + "-\u{1F332}\uFFFD";
    const malformed = prefix + "-\u{1F332}\uD800";
    await adminQuery(
      `INSERT INTO gestoque_stock.tenant_memberships
         (identity_id, tenant_id, status, granted_by_identity_id)
       VALUES ($1, $2, 'active', $1)`,
      [actorId, tenantId],
    );
    await expect(findActiveTenantMembership(env, actorId, malformed)).rejects.toThrow();
    await expectDenied(await requestContext({ tenantId: malformed }));
    const events = await adminQuery(
      "SELECT result FROM gestoque_stock.audit_events WHERE tenant_id=$1",
      [tenantId],
    );
    expect(events.rows).toEqual([]);
    await expectContext(await requestContext({ tenantId }), tenantId);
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

  it("does not establish context from a direct URL or credentials in query parameters", async () => {
    const url = new URL(endpoint);
    url.searchParams.set("tenantId", tenant);
    url.searchParams.set("access_token", actorToken.slice(7));
    const direct = await worker.fetch(new Request(url), env, undefined);
    await expectDenied(direct, 405);
    const post = (body: object, headers: Record<string, string>) =>
      worker.fetch(
        new Request(url, {
          method: "POST",
          headers: { "content-type": "application/json", ...headers },
          body: JSON.stringify(body),
        }),
        env,
        undefined,
      );
    await expectDenied(await post({}, { authorization: actorToken }), 400);
    await expectDenied(await post({ tenantId: tenant }, {}));
    expect(providerFetch).not.toHaveBeenCalled();
  });

  it("binds the decision to the verified identity and body Tenant despite conflicting claims", async () => {
    const claims = {
      userId: otherIdentityId,
      kind: "root",
      context: "root-global",
      owner: "true",
      realIdentityId: otherIdentityId,
      profile: "administracao_grupo",
      organizationalScope: "E3",
      dataScope: "S2",
    };
    const post = (tenantId: string, queryTenant: string) =>
      worker.fetch(
        new Request(endpoint + "?" + new URLSearchParams({ tenantId: queryTenant, ...claims }), {
          method: "POST",
          headers: {
            authorization: actorToken,
            "content-type": "application/json",
            "x-root": "true",
            "x-context": "root-global",
          },
          body: JSON.stringify({
            tenantId,
            ...claims,
            context: { kind: "root-global", identity: claims },
          }),
        }),
        env,
        undefined,
      );
    await expectDenied(await post(otherTenant, tenant));
    const context = await expectContext(await post(tenant, otherTenant), tenant);
    expect(() => requireOperationAuthorization(context)).toThrow(OperationAuthorizationDenied);
    expect(providerFetch).toHaveBeenCalledTimes(2);
  });

  it("keeps public demo queries separate from authenticated PostgreSQL memberships", async () => {
    const choices = listDemoTenants();
    expect(choices).toContainEqual(getDefaultDemoTenant());
    expect(choices.map(({ id }) => id)).not.toContain(tenant);
    expect(() => getDemoTenantById(tenant)).toThrow();
    for (const { id } of choices) {
      const demo = getDemoTenantById(id);
      expect(() => requireOperationAuthorization(demo)).toThrow(OperationAuthorizationDenied);
      await expectDenied(await requestContext({ tenantId: demo.id }));
    }
  });

  it("isolates two active memberships of one identity even for the same profile and operation", async () => {
    const tenants = [prefix + "-a", prefix + "-b"];
    const memberships = [randomUUID(), randomUUID()];
    const profiles = [randomUUID(), randomUUID()];
    const base = { profile: "responsavel_estoque", operation: "CI-ONLY" } as const;
    const a = { ...base, organizationalScope: "E2", dataScope: "S1" };
    const b = { ...base, organizationalScope: "E3", dataScope: "S2" };
    const client = new Client({ connectionString: appUrl });
    await client.connect();
    try {
      await adminQuery(
        `INSERT INTO gestoque_stock.tenant_memberships (id, identity_id, tenant_id, status, granted_by_identity_id)
         VALUES ($1,$3,$4,'active',$3), ($2,$3,$5,'active',$3)`,
        [...memberships, actorId, ...tenants],
      );
      await adminQuery(
        `INSERT INTO gestoque_stock.membership_profiles (id, membership_id, profile_code, granted_by_identity_id)
         VALUES ($1,$3,'responsavel_estoque',$5), ($2,$4,'responsavel_estoque',$5),
                (gen_random_uuid(),$3,'solicitante',$5)`,
        [...profiles, ...memberships, actorId],
      );
      await adminQuery(
        `INSERT INTO gestoque_stock.operation_grants
           (membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
         VALUES ($1,'CI-ONLY','E2','S1',$3), ($2,'CI-ONLY','E3','S2',$3)`,
        [...profiles, actorId],
      );

      // No Tenant filter here: the application role's row policies must isolate the results.
      const visible = async () =>
        (await client.query("SELECT membership_profile_id FROM gestoque_stock.operation_grants"))
          .rows;
      for (const [index, end] of [
        [0, "COMMIT"],
        [1, "ROLLBACK"],
        [0, "COMMIT"],
      ] as const) {
        const tenantId = tenants[index]!;
        const context = await resolveTenantContextFromRequest(
          new Request(endpoint, { headers: { authorization: actorToken } }),
          env,
          tenantId,
        );
        expect(context.identity.userId).toBe(actorId);
        expect(context.tenantId).toBe(tenantId);
        expect(context.membership).toMatchObject({
          id: memberships[index],
          identityId: actorId,
          tenantId,
        });
        expect(await listMembershipProfiles(env, context)).toEqual(
          index === 0 ? [base.profile, "solicitante"] : [base.profile],
        );
        await client.query("BEGIN READ ONLY");
        const check = (policy: typeof a) =>
          hasCurrentOperationGrantInTransaction(client, context, policy);
        expect(await check(a)).toBe(index === 0);
        expect(await check(b)).toBe(index === 1);
        expect(await check({ ...a, dataScope: b.dataScope })).toBe(false);
        expect(await check({ ...b, dataScope: a.dataScope })).toBe(false);
        expect(await visible()).toEqual([{ membership_profile_id: profiles[index] }]);
        await client.query(end);
        expect(await visible()).toEqual([]);
        expect(() => requireOperationAuthorization(context)).toThrow(OperationAuthorizationDenied);
      }
      expect(providerFetch).toHaveBeenCalledTimes(3);
      const events = await adminQuery(
        `SELECT tenant_id, entity_id, count(*)::int AS total FROM gestoque_stock.audit_events
         WHERE actor_identity_id=$1 AND tenant_id=ANY($2::text[]) AND result='succeeded'
         GROUP BY tenant_id, entity_id ORDER BY tenant_id`,
        [actorId, tenants],
      );
      expect(events.rows).toEqual([
        { tenant_id: tenants[0], entity_id: memberships[0], total: 2 },
        { tenant_id: tenants[1], entity_id: memberships[1], total: 1 },
      ]);
    } finally {
      await client.end();
      await adminQuery(
        "DELETE FROM gestoque_stock.operation_grants WHERE membership_profile_id=ANY($1::uuid[])",
        [profiles],
      );
      await adminQuery(
        "DELETE FROM gestoque_stock.membership_profiles WHERE membership_id=ANY($1::uuid[])",
        [memberships],
      );
    }
  });

  it("revalidates explicit Tenant changes against current PostgreSQL membership", async () => {
    await expectContext(await requestContext({ tenantId: tenant }), tenant);
    await expectContext(await requestContext({ tenantId: switchTenant }), switchTenant);
    const switchEvents = () =>
      adminQuery(
        "SELECT * FROM gestoque_stock.audit_events WHERE actor_identity_id = $1 AND tenant_id = $2",
        [actorId, switchTenant],
      );
    const before = await switchEvents();
    expect(before.rows).toHaveLength(1);
    await adminQuery(
      "UPDATE gestoque_stock.tenant_memberships SET status = 'inactive' WHERE identity_id = $1 AND tenant_id = $2",
      [actorId, switchTenant],
    );
    await expectContext(await requestContext({ tenantId: tenant }), tenant);
    await expectDenied(await requestContext({ tenantId: switchTenant }));
    expect(providerFetch).toHaveBeenCalledTimes(4);
    const after = (await switchEvents()).rows;
    expect(after).toHaveLength(2);
    expect(after).toContainEqual(before.rows[0]);
    expect(after).toContainEqual(expect.objectContaining({ result: "denied", entity_id: null }));
  });

  it.each(["expired", "inactive"])(
    "denies a membership that becomes %s while the Worker waits for the row lock",
    async (change) => {
      const tenantId = prefix + "-wait-" + change;
      await adminQuery(
        `INSERT INTO gestoque_stock.tenant_memberships
           (identity_id, tenant_id, status, granted_by_identity_id)
         VALUES ($1, $2, 'active', $1)`,
        [actorId, tenantId],
      );
      const writer = new Client({ connectionString: adminUrl });
      await writer.connect();
      try {
        await writer.query("BEGIN");
        await writer.query(
          "SELECT id FROM gestoque_stock.tenant_memberships WHERE identity_id=$1 AND tenant_id=$2 FOR UPDATE",
          [actorId, tenantId],
        );
        const pending = requestContext({ tenantId });
        try {
          let waiting = false;
          for (let attempt = 0; attempt < 100 && !waiting; attempt++) {
            const locks = await writer.query(
              `SELECT 1 FROM pg_locks WHERE NOT granted AND locktype='transactionid'
               AND pg_backend_pid()=ANY(pg_blocking_pids(pid))`,
            );
            waiting = !!locks.rowCount;
            if (!waiting) await writer.query("SELECT pg_sleep(0.01)");
          }
          expect(waiting).toBe(true);
          await writer.query(
            `UPDATE gestoque_stock.tenant_memberships
             SET status=CASE WHEN $3='inactive' THEN 'inactive' ELSE status END,
                 valid_until=CASE WHEN $3='expired' THEN clock_timestamp() ELSE valid_until END
             WHERE identity_id=$1 AND tenant_id=$2`,
            [actorId, tenantId, change],
          );
          await writer.query("COMMIT");
        } catch (error) {
          await writer.query("ROLLBACK");
          await pending;
          throw error;
        }
        await expectDenied(await pending);
        expect(providerFetch).toHaveBeenCalledOnce();
        const events = await adminQuery(
          "SELECT result, entity_id FROM gestoque_stock.audit_events WHERE actor_identity_id=$1 AND tenant_id=$2",
          [actorId, tenantId],
        );
        expect(events.rows).toEqual([{ result: "denied", entity_id: null }]);
      } finally {
        await writer.end();
      }
    },
  );

  it("persists only committed audit decisions with the verified actor and exact membership", async () => {
    const tenantId = prefix + "-history";
    const membership = await adminQuery(
      `INSERT INTO gestoque_stock.tenant_memberships
         (identity_id, tenant_id, status, granted_by_identity_id)
       VALUES ($1,$2,'active',$1) RETURNING id`,
      [actorId, tenantId],
    );
    const history = async () =>
      (
        await adminQuery(
          `SELECT actor_identity_id, entity_id, result FROM gestoque_stock.audit_events
         WHERE tenant_id=$1 ORDER BY result`,
          [tenantId],
        )
      ).rows;
    const writer = new Client({ connectionString: auditUrl });
    await writer.connect();
    try {
      await writer.query("BEGIN");
      for (const id of [actorId, otherIdentityId]) {
        const decision = await writer.query(
          "SELECT id FROM gestoque_stock.establish_authenticated_tenant_context($1,$2)",
          [id, tenantId],
        );
        expect(decision.rows).toEqual(id === actorId ? membership.rows : []);
      }
      expect(await history()).toEqual([]);
      await writer.query("ROLLBACK");
      expect(await history()).toEqual([]);
    } finally {
      await writer.end();
    }

    await expectDenied(await requestContext({ tenantId, userId: actorId }, null));
    await expectDenied(await requestContext({ tenantId }, "Bearer fixture.invalid.token"));
    expect(await history()).toEqual([]);
    const [allowed, denied] = await Promise.all([
      requestContext({ tenantId, userId: otherIdentityId }, actorToken),
      requestContext({ tenantId, userId: actorId }, otherToken),
    ]);
    await expectContext(allowed, tenantId);
    await expectDenied(denied);
    const persisted = await history();
    expect(persisted).toEqual([
      { actor_identity_id: otherIdentityId, entity_id: null, result: "denied" },
      { actor_identity_id: actorId, entity_id: membership.rows[0].id, result: "succeeded" },
    ]);
    await adminQuery("DELETE FROM gestoque_stock.tenant_memberships WHERE id=$1", [
      membership.rows[0].id,
    ]);
    expect(await history()).toEqual(persisted);
  });

  it("does not record success after membership expiration while the audit insert waits", async () => {
    const tenantId = prefix + "-audit-wait";
    const blocker = new Client({ connectionString: adminUrl });
    await blocker.connect();
    try {
      await adminQuery(
        `INSERT INTO gestoque_stock.tenant_memberships
           (identity_id, tenant_id, status, granted_by_identity_id, valid_until)
         VALUES ($1, $2, 'active', $1, clock_timestamp() + interval '1 second')`,
        [actorId, tenantId],
      );
      await blocker.query("BEGIN");
      await blocker.query("LOCK TABLE gestoque_stock.audit_events IN SHARE MODE");
      const pending = requestContext({ tenantId });
      try {
        let blocked = false;
        for (let i = 0; i < 100 && !blocked; i++) {
          const wait = await blocker.query(
            `SELECT 1 FROM pg_locks WHERE relation='gestoque_stock.audit_events'::regclass
               AND NOT granted AND mode='RowExclusiveLock'
               AND pg_backend_pid()=ANY(pg_blocking_pids(pid))`,
          );
          blocked = wait.rowCount === 1;
          if (!blocked) await blocker.query("SELECT pg_sleep(0.01)");
        }
        expect(blocked).toBe(true);
        const deadline = await blocker.query(
          `SELECT pg_sleep(extract(epoch FROM valid_until-clock_timestamp())::double precision)
           FROM gestoque_stock.tenant_memberships
           WHERE identity_id=$1 AND tenant_id=$2 AND valid_until>clock_timestamp()`,
          [actorId, tenantId],
        );
        expect(deadline.rowCount).toBe(1);
      } finally {
        await blocker.query("ROLLBACK");
      }
      const response = await pending;
      const events = await adminQuery(
        `SELECT e.result, e.entity_id, e.occurred_at > m.valid_until AS expired
         FROM gestoque_stock.audit_events e
         JOIN gestoque_stock.tenant_memberships m
           ON m.identity_id=e.actor_identity_id AND m.tenant_id=e.tenant_id
         WHERE e.actor_identity_id=$1 AND e.tenant_id=$2`,
        [actorId, tenantId],
      );
      expect(events.rows).toEqual([{ result: "denied", entity_id: null, expired: true }]);
      await expectDenied(response);
    } finally {
      await blocker.end();
    }
  });

  it.each([undefined, env.HYPERDRIVE])(
    "does not establish context without a dedicated audit credential",
    async (auditBinding) => {
      await expectDenied(
        await requestContext({ tenantId: tenant }, actorToken, undefined, {
          ...env,
          AUDIT_HYPERDRIVE: auditBinding,
        }),
      );
      expect(providerFetch).toHaveBeenCalledOnce();
    },
  );

  it.each([
    ["application", appUrl],
    ["auditor", auditUrl],
  ])("blocks direct audit table access for the %s connection", async (_role, url) => {
    const client = new Client({ connectionString: url });
    try {
      await client.connect();
      for (const statement of [
        "SELECT id FROM gestoque_stock.audit_events",
        "INSERT INTO gestoque_stock.audit_events DEFAULT VALUES",
        "UPDATE gestoque_stock.audit_events SET result = 'succeeded'",
        "DELETE FROM gestoque_stock.audit_events",
      ]) {
        await expect(client.query(statement)).rejects.toMatchObject({ code: "42501" });
      }
    } finally {
      await client.end();
    }
  });

  it("rejects audit attribution by the ordinary connection even with matching session settings", async () => {
    const otherMembership = await adminQuery(
      "SELECT id FROM gestoque_stock.tenant_memberships WHERE identity_id = $1 AND tenant_id = $2",
      [otherIdentityId, otherTenant],
    );
    const events = () =>
      adminQuery(
        "SELECT id FROM gestoque_stock.audit_events WHERE actor_identity_id = $1 AND tenant_id = $2",
        [otherIdentityId, otherTenant],
      );
    const before = await events();
    const client = new Client({ connectionString: appUrl });
    try {
      await client.connect();
      await client.query("BEGIN");
      await client.query(
        "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
        [otherIdentityId, otherTenant],
      );
      await client.query("SAVEPOINT common_role");
      await expect(
        client.query("SELECT gestoque_stock.record_tenant_context_established($1::uuid)", [
          otherMembership.rows[0].id,
        ]),
      ).rejects.toMatchObject({ code: "42883" });
      await client.query("ROLLBACK TO SAVEPOINT common_role");
      await expect(
        client.query(
          "SELECT * FROM gestoque_stock.establish_authenticated_tenant_context($1::uuid, $2)",
          [otherIdentityId, otherTenant],
        ),
      ).rejects.toMatchObject({ code: "42501" });
      await client.query("ROLLBACK");
    } finally {
      await client.end();
    }
    expect((await events()).rows).toEqual(before.rows);
  });
});
