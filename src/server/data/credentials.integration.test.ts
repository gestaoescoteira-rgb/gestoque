import { publishIdentity } from "../../../scripts/publish-identity";
import { sessionFixture } from "./session.fixture";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { it, expect, vi } from "vitest";
import worker from "../../server";
import {
  changeCredentials,
  endCredentialSession,
  renewCredentialSession,
  requestRecovery,
  type CredentialServices,
} from "./credentials.server";
import { registerInstitutionalIdentityInTransaction } from "./institutional-identity.server";

function database() {
  const connectionString = process.env["TEST_DATABASE_URL"];
  if (connectionString !== "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci")
    throw new Error("Disposable DB required");
  return connectionString;
}

async function fixture(verified = true) {
  const connectionString = database();
  const identityId = randomUUID(),
    email = identityId + "@example.invalid";
  const c = new Client({ connectionString });
  await c.connect();
  try {
    await c.query("BEGIN");
    await c.query("INSERT INTO auth.users(id,email,email_confirmed_at) VALUES ($1,$2,$3)", [
      identityId,
      email,
      verified ? new Date() : null,
    ]);
    await registerInstitutionalIdentityInTransaction(c, {
      actorIdentityId: randomUUID(),
      tenantId: (verified ? "confirmed-" : "pending-") + randomUUID(),
      subjectIdentityId: identityId,
    });
    await c.query("COMMIT");
  } finally {
    await c.end();
  }
  const paths: string[] = [];
  const access = sessionFixture(identityId);
  const s: CredentialServices = {
    env: {
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
      HYPERDRIVE: {
        connectionString: connectionString.replace(
          "ci_user:ci_only_password",
          "ci_credentials:ci_credentials_only",
        ),
      },
    },
    recoveryExpirySeconds: 1800,
    async allowOrigin() {
      return true;
    },
    async request(url, init) {
      const path = String(url).split("/auth/v1/")[1]!;
      paths.push(path);
      if (path === "user" && init?.method !== "PUT")
        return Response.json({ id: identityId, is_anonymous: false });
      if (path === "verify" || path.startsWith("token?"))
        return Response.json({
          access_token: access,
          refresh_token: path.endsWith("=refresh_token") ? "rotated-fixture" : "initial-fixture",
        });
      return Response.json({});
    },
  };
  async function query(sql: string) {
    const db = new Client({ connectionString });
    await db.connect();
    try {
      return (await db.query(sql, [identityId])).rows;
    } finally {
      await db.end();
    }
  }
  const recover = {
    operation: "M1-027",
    email,
    otp: "dummy-otp",
    password: "dummy-password",
    captcha: "dummy-captcha",
  } as const;
  const change = {
    operation: "M1-028",
    email,
    authorization: "Bearer " + sessionFixture(identityId),
    currentPassword: "old-password",
    password: "dummy-password",
    captcha: "dummy-captcha",
  } as const;
  return { s, paths, email, query, recover, change, access };
}

it("does not send recovery to an unverified Supabase address", async () => {
  const { s, paths, email, recover } = await fixture(false);
  expect(await requestRecovery(s, email, recover.captcha)).toEqual({ received: true });
  expect(paths).toEqual([]);
});

it("commits one recovery reservation across clients and consumes one verified recovery without secrets", async () => {
  const { s, paths, email, query, recover, access } = await fixture();
  const send = () => requestRecovery(s, email, recover.captcha);
  const unknown = await requestRecovery(s, "unknown@example.invalid", recover.captcha);
  expect(await Promise.all([send(), send()])).toEqual([unknown, unknown]);
  expect(paths).toEqual(["recover"]);
  expect(await changeCredentials(s, recover)).toEqual({ completed: true });
  expect(await changeCredentials(s, recover)).toEqual({ completed: false });
  expect(paths).toEqual(["recover", "verify", "user", "user", "logout?scope=global"]);
  const rows = await query("SELECT * FROM gestoque_stock.credential_events WHERE identity_id=$1");
  const central = await query(
    "SELECT * FROM gestoque_stock.audit_history WHERE entity_type='credential' AND entity_id=$1",
  );
  expect(central).toHaveLength(rows.length);
  expect(
    central
      .filter((r) => r.action === "M1-026")
      .every((r) => r.actor_identity_id === null && r.tenant_id === null),
  ).toBe(true);
  for (const secret of [
    email,
    recover.password,
    recover.captcha,
    recover.otp,
    access,
    "rotated-fixture",
  ])
    expect(JSON.stringify([rows, central])).not.toContain(secret);
  expect(rows.filter((r) => r.operation === "M1-027" && r.outcome === "confirmed")).toHaveLength(1);
});

it("rejects expired recovery and enforces the rolling hourly quota independently of cooldown", async () => {
  const { s, paths, email, query, recover } = await fixture();
  await query(`WITH attempts AS (INSERT INTO gestoque_stock.credential_events(identity_id,operation,outcome,occurred_at)
 SELECT $1,'M1-026','reserved',clock_timestamp()-age*interval '1 minute' FROM unnest(ARRAY[50,40,31]) age RETURNING id)
 INSERT INTO gestoque_stock.credential_events(identity_id,operation,outcome,parent_id)
 SELECT $1,'M1-026','confirmed',id FROM attempts`);
  expect(await changeCredentials(s, recover)).toEqual({ completed: false });
  await requestRecovery(s, email, recover.captcha);
  expect(paths).toEqual([]);
});

it("denies by origin or unsafe provider TTL and keeps uncertain sends charged", async () => {
  const { s, paths, email, recover } = await fixture();
  await requestRecovery({ ...s, recoveryExpirySeconds: 1801 }, email, recover.captcha);
  await requestRecovery(
    {
      ...s,
      async allowOrigin() {
        return false;
      },
    },
    email,
    recover.captcha,
  );
  let calls = 0;
  await requestRecovery(
    {
      ...s,
      async request() {
        calls++;
        throw new Error("lost");
      },
    },
    email,
    recover.captcha,
  );
  expect(calls).toBe(1);
  await requestRecovery(s, email, recover.captcha);
  expect(await changeCredentials(s, recover)).toEqual({ completed: false });
  expect(paths).toEqual([]);
});

it("reauthenticates the holder, invalidates other sessions and rotates the replacement session", async () => {
  const { s, paths, change, access } = await fixture();
  expect(await changeCredentials(s, change)).toMatchObject({
    completed: true,
    session: { refresh_token: "rotated-fixture" },
  });
  expect(paths).toEqual([
    "user",
    "token?grant_type=password",
    "user",
    "user",
    "logout?scope=others",
    "token?grant_type=refresh_token",
    "user",
  ]);
  expect(await endCredentialSession(s, "Bearer " + access, "local")).toBe(true);
  expect(paths.at(-1)).toBe("logout?scope=local");
});

it("rejects switching sessions of the same account during renewal", async () => {
  const { s, change } = await fixture();
  await expect(
    renewCredentialSession(s, {
      access_token: change.authorization.slice(7),
      refresh_token: "initial-fixture",
    }),
  ).rejects.toThrow("Session rotation unavailable");
});

it("refuses identity mismatch and never reports completion after uncertain revocation", async () => {
  const { s, paths, change, query } = await fixture();
  const request = s.request!;
  expect(
    await changeCredentials(
      {
        ...s,
        async request() {
          return Response.json({ id: randomUUID(), is_anonymous: false });
        },
      },
      change,
    ),
  ).toEqual({ completed: false });
  expect(paths).toEqual([]);
  expect(
    await changeCredentials(
      {
        ...s,
        async request(url, init) {
          if (String(url).includes("scope=others")) return new Response(null, { status: 503 });
          return request(url, init);
        },
      },
      change,
    ),
  ).toEqual({ completed: false });
  expect(paths.at(-1)).toBe("logout?scope=global");
  expect(
    await query(
      "SELECT id FROM gestoque_stock.credential_events WHERE identity_id=$1 AND operation='M1-028' AND outcome='confirmed'",
    ),
  ).toHaveLength(0);
});

it("restricts the credential login to bounded functions", async () => {
  const { s } = await fixture();
  const c = new Client(s.env.HYPERDRIVE!);
  await c.connect();
  try {
    for (const table of [
      "auth.users",
      "gestoque_stock.institutional_identities",
      "gestoque_stock.credential_events",
      "gestoque_stock.audit_history",
      "gestoque_stock.tenant_memberships",
    ]) {
      await expect(c.query("SELECT * FROM " + table)).rejects.toMatchObject({ code: "42501" });
    }
    await expect(
      c.query("SELECT gestoque_stock.audit_credential(NULL,'M1-026','reserved',NULL)"),
    ).rejects.toThrow();
    expect(
      (
        await c.query(
          "SELECT has_function_privilege('gestoque_app','gestoque_stock.credential_recipient(text)','EXECUTE') AS allowed",
        )
      ).rows,
    ).toEqual([{ allowed: false }]);
  } finally {
    await c.end();
  }
});

it("rejects navigation and URL parameters on both private POST handlers before authentication", async () => {
  const origin = "https://gestoque.test";
  for (const path of ["/api/identity", "/api/credentials"]) {
    for (const [request, status] of [
      [new Request(origin + path), 405],
      [
        new Request(origin + path + "?tenantId=other", {
          method: "POST",
          headers: { origin, "content-type": "application/json", "CF-Connecting-IP": "192.0.2.4" },
          body: "{}",
        }),
        403,
      ],
    ] as const) {
      const response = await worker.fetch(request, {}, {});
      expect(response.status).toBe(status);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(await response.text()).toBe("");
    }
  }
});

it("runs the Worker credential boundary with isolated PostgreSQL and a controlled provider", async () => {
  const { s, change, email, recover, access, paths, query } = await fixture();
  const pending: Promise<unknown>[] = [];
  const limit = vi.fn(async (_input: { key: string }) => ({ success: true }));
  const env = {
    ...s.env,
    HYPERDRIVE: undefined,
    CREDENTIAL_HYPERDRIVE: s.env.HYPERDRIVE,
    RECOVERY_EXPIRY_SECONDS: "1800",
    CREDENTIAL_ORIGIN_LIMIT: { limit },
  };
  const origin = "https://gestoque.test";
  const send = (body: object, extra: Record<string, string> = {}) =>
    worker.fetch(
      new Request(origin + "/api/credentials", {
        method: "POST",
        headers: {
          origin,
          "content-type": "application/json",
          "CF-Connecting-IP": "192.0.2.1",
          authorization: "Bearer " + access,
          ...extra,
        },
        body: JSON.stringify(body),
      }),
      env,
      {
        waitUntil(task: Promise<unknown>) {
          pending.push(task);
        },
      },
    );
  vi.stubGlobal("fetch", s.request);
  try {
    const captcha = recover.captcha,
      password = recover.password;
    const start = { action: "recover", email, captcha };
    expect((await send(start, { origin: "https://foreign.invalid" })).status).toBe(403);
    expect(
      (await send(start, { "CF-Connecting-IP": "", "X-Forwarded-For": "192.0.2.1" })).status,
    ).toBe(403);
    expect(limit).not.toHaveBeenCalled();
    limit.mockResolvedValueOnce({ success: false });
    expect((await send(start)).status).toBe(429);
    expect((await send({ ...start, identityId: randomUUID() })).status).toBe(400);
    expect(paths).toEqual([]);
    const response = await send(start, { "X-Forwarded-For": "192.0.2.2" });
    expect(limit).toHaveBeenLastCalledWith({ key: "192.0.2.1" });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ received: true });
    await Promise.all(pending);
    expect(paths).toEqual(["recover"]);
    const login = await send({ action: "login", email, password, captcha });
    expect(login.status).toBe(200);
    expect(login.headers.get("cache-control")).toBe("no-store");
    expect(await login.json()).toEqual({ access_token: access, refresh_token: "initial-fixture" });
    expect(
      (await send({ action: "reset", email, captcha, password, otp: recover.otp })).status,
    ).toBe(200);
    const changed = await send({
      action: "change",
      email,
      captcha,
      password,
      currentPassword: change.currentPassword,
    });
    expect(changed.status).toBe(200);
    expect(changed.headers.get("cache-control")).toBe("no-store");
    expect((await send({ action: "refresh", refreshToken: "initial-fixture" })).status).toBe(200);
    expect((await send({ action: "logout", scope: "local" })).status).toBe(204);
    const sessionHistory = await query(
      `SELECT e.action,e.tenant_id,parent.action AS origin FROM gestoque_stock.audit_history e
       LEFT JOIN gestoque_stock.audit_history parent ON parent.source=e.source AND parent.event_id=e.reference_id
       WHERE e.actor_identity_id=$1 AND e.action IN ('login','refresh','logout_local') AND e.result='confirmed'
       ORDER BY e.action,parent.action`,
    );
    expect(sessionHistory).toEqual([
      { action: "login", tenant_id: null, origin: null },
      { action: "logout_local", tenant_id: null, origin: "logout_local" },
      { action: "refresh", tenant_id: null, origin: "M1-028" },
      { action: "refresh", tenant_id: null, origin: "refresh" },
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("executes only locked institutional acts and releases invitation material after commit", async () => {
  const db = new Client({ connectionString: database() });
  await db.connect();
  const backend = new Client({
    connectionString: database().replace(
      "ci_user:ci_only_password",
      "ci_identity:ci_identity_only",
    ),
  });
  await backend.connect();
  const publisher = new Client({
    connectionString: database().replace("ci_user:ci_only_password", "ci_issuer:ci_issuer_only"),
  });
  await publisher.connect();
  try {
    await expect(backend.query("SELECT * FROM gestoque_stock.identity_acts")).rejects.toMatchObject(
      { code: "42501" },
    );
    expect((await backend.query("SELECT * FROM gestoque_stock.tenant_memberships")).rowCount).toBe(
      0,
    );
    const admin = randomUUID(),
      user = randomUUID(),
      tenant = randomUUID(),
      issuer = randomUUID(),
      inv = randomUUID(),
      intent = randomUUID();
    const email = user + "@example.invalid";
    await db.query("INSERT INTO auth.users(id,email,email_confirmed_at) VALUES ($1,$2,now())", [
      user,
      email,
    ]);
    const roles = await db.query(
      `WITH m AS (INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
 VALUES ($1,$2,'active',$3) RETURNING id), p AS (INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
 SELECT id,'administrador_tenant',$3 FROM m RETURNING id)
 INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
 SELECT p.id,code,'E3','S2',$3 FROM p,unnest(ARRAY['PER-030','PER-031']) code RETURNING *`,
      [admin, tenant, issuer],
    );
    const profile = roles.rows[0].membership_profile_id;
    const grant = (code: string) => roles.rows.find((r) => r.operation_code === code).id;
    const oldId = randomUUID(),
      freshId = randomUUID();
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [oldId, user]);
    const adminSid = randomUUID();
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [adminSid, admin]);
    const adminToken = "Bearer " + sessionFixture(admin, adminSid),
      userToken = "Bearer " + sessionFixture(user, oldId);
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) =>
      Response.json({
        id: new Headers(init.headers).get("authorization") === adminToken ? admin : user,
        is_anonymous: false,
      }),
    );
    let secret = "",
      delivered = false;
    const env = {
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
      IDENTITY_HYPERDRIVE: {
        connectionString: database().replace(
          "ci_user:ci_only_password",
          "ci_identity:ci_identity_only",
        ),
      },
      CREDENTIAL_ORIGIN_LIMIT: {
        async limit() {
          return { success: true };
        },
      },
      INVITATION_DELIVERY_KEY: randomUUID().replaceAll("-", "").repeat(2),
      INVITATION_DELIVERY: {
        async fetch(request: Request) {
          const data = (await request.json()) as { secret: string; address: string };
          secret = data.secret;
          delivered =
            data.address === email &&
            (
              await db.query(
                "SELECT id FROM gestoque_stock.institutional_invitation_events WHERE issued_id=$1",
                [inv],
              )
            ).rowCount === 1;
          return new Response(null, { status: 204 });
        },
      },
    };
    const send = (
      action: string,
      reference: string,
      authorization = adminToken,
      extra: object = {},
    ) =>
      worker.fetch(
        new Request("https://gestoque.test/api/identity", {
          method: "POST",
          headers: {
            origin: "https://gestoque.test",
            "content-type": "application/json",
            "CF-Connecting-IP": "192.0.2.4",
            authorization,
          },
          body: JSON.stringify({ action, reference, ...extra }),
        }),
        env,
        {},
      );
    let requirement: string | null = null,
      activation: string | null = null,
      membership: string | null = null,
      previous: string | null = null;
    const publish = async (category: string, data: object) => {
      const receipt = await publishIdentity(publisher, category, {
        tenant_id: tenant,
        basis: randomUUID(),
        valid_until: new Date(Date.now() + 3600000),
        ...data,
      });
      if (category === "link")
        expect(receipt.path).toBe("/?acesso=institucional#decision=M1-009:" + receipt.id);
      return receipt.id;
    };
    await db.query(
      "INSERT INTO gestoque_stock.identity_publishers(principal,tenant_id,issuer_id,kind,basis,valid_until) SELECT 'ci_issuer',$1,$2,k,gen_random_uuid(),now()+interval '1 day' FROM unnest(ARRAY['act','link','manifest','attestation']) k",
      [tenant, issuer],
    );
    await expect(
      backend.query("SELECT gestoque_stock.publish_identity_evidence('act','{}')"),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(
      publish("manifest", { tenant_id: randomUUID(), revision: "fixture", required_items: [] }),
    ).rejects.toThrow();
    await expect(
      publish("manifest", { issuer_id: randomUUID(), revision: "fixture", required_items: [] }),
    ).rejects.toThrow();
    async function issue(action: string, recipient = false) {
      const invite = action.startsWith("M1-02"),
        life = ["suspend", "inactivate", "reactivate"].includes(action);
      const key = !life && !["M1-001", "M1-002"].includes(action);
      return publish("act", {
        actor_id: recipient ? user : admin,
        subject_id: user,
        action,
        reason: "fixture",
        target_kind: "ordinary",
        profile_id: recipient ? null : profile,
        grant_id: recipient || invite ? null : grant(action === "M1-008" ? "PER-031" : "PER-030"),
        invitation_id: key ? inv : null,
        intent_id: key ? intent : null,
        requirements_id: key ? requirement : null,
        activation_id: action === "first_access_check" ? activation : null,
        membership_id: life ? membership : null,
        previous_id: previous,
        resolution_id: action === "reactivate" ? randomUUID() : null,
      });
    }
    const create = await issue("M1-002");
    expect((await send("M1-002", create, userToken)).status).toBe(403);
    expect((await send("M1-002", create, adminToken, { tenantId: "foreign" })).status).toBe(400);
    const attempts = await Promise.all([send("M1-002", create), send("M1-002", create)]);
    expect(attempts.map((r) => r.status).sort()).toEqual([200, 403]);
    const revoked = await issue("M1-001");
    await db.query("UPDATE gestoque_stock.identity_acts SET revoked_at=now() WHERE id=$1", [
      revoked,
    ]);
    expect((await send("M1-001", revoked)).status).toBe(403);
    const invitation = await issue("M1-020");
    const response = await send("M1-020", invitation);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      recorded: true,
      accessGranted: false,
      deliveryConfirmed: true,
    });
    expect(delivered).toBe(true);
    expect(secret).toMatch(/^[a-f0-9]{64}$/);
    const stale = secret;
    const deliver = env.INVITATION_DELIVERY.fetch;
    env.INVITATION_DELIVERY.fetch = async (req) => {
      await deliver(req);
      throw new Error("response lost");
    };
    const renewal = await issue("M1-023");
    expect(await (await send("M1-023", renewal)).json()).toEqual({
      recorded: true,
      accessGranted: false,
      deliveryConfirmed: false,
    });
    expect((await send("M1-023", renewal)).status).toBe(403);
    const history = await db.query(
      "SELECT * FROM gestoque_stock.identity_attempts WHERE reference_id=$1",
      [renewal],
    );
    expect(history.rows.some((r) => r.result === "delivery_unconfirmed")).toBe(true);
    expect(JSON.stringify(history.rows)).not.toContain(secret);
    const renewalAudit = await db.query(
      "SELECT source,actor_identity_id,tenant_id,action,result FROM gestoque_stock.audit_history WHERE reference_id=$1 ORDER BY result",
      [renewal],
    );
    expect(renewalAudit.rows).toEqual(
      ["delivery_unconfirmed", "denied", "success"].map((result) => ({
        source: result === "success" ? "institutional_invitation_events" : "identity_attempts",
        actor_identity_id: admin,
        tenant_id: tenant,
        action: "M1-023",
        result,
      })),
    );
    const reply = await issue("M1-025", true);
    expect(
      (await send("M1-025", reply, userToken, { decision: "accept", secret: stale })).status,
    ).toBe(403);
    expect((await send("M1-025", reply, userToken, { decision: "accept", secret })).status).toBe(
      200,
    );
    expect(
      (
        await db.query(
          "SELECT result FROM gestoque_stock.audit_history WHERE reference_id=$1 AND actor_identity_id=$2 AND tenant_id=$3 ORDER BY result",
          [reply, user, tenant],
        )
      ).rows,
    ).toEqual([{ result: "denied" }, { result: "success" }]);
    expect((await send("M1-008", await issue("M1-008"))).status).toBe(200);
    await publish("manifest", { revision: "fixture", required_items: ["test"] });
    const attest = (items: string[]) =>
      publish("attestation", {
        subject_id: user,
        invitation_id: inv,
        intent_id: intent,
        revision: "fixture",
        confirmed_items: items,
      });
    requirement = await attest([]);
    expect((await send("onboarding", await issue("onboarding", true), userToken)).status).toBe(403);
    requirement = await attest(["test"]);
    expect((await send("onboarding", await issue("onboarding", true), userToken)).status).toBe(200);
    activation = await issue("M1-004");
    expect((await send("M1-004", activation!)).status).toBe(200);
    membership = (
      await db.query(
        "SELECT id FROM gestoque_stock.tenant_memberships WHERE identity_id=$1 AND tenant_id=$2 AND status='inactive'",
        [user, tenant],
      )
    ).rows[0].id;
    const linkDecision = (reactivation: string | null, permission = "PER-031") =>
      publish("link", {
        actor_id: admin,
        subject_id: user,
        membership_id: membership,
        activation_id: activation,
        reactivation_id: reactivation,
        grant_id: grant(permission),
        reason: "fixture",
      });
    expect((await send("M1-009", await linkDecision(null, "PER-030"))).status).toBe(403);
    const initial = await linkDecision(null);
    // The PER-031 link decision must not outlive the authority behind M1-004.
    await db.query("BEGIN");
    try {
      await db.query(
        "UPDATE gestoque_stock.operation_grants SET revoked_at=clock_timestamp() WHERE id=$1",
        [grant("PER-030")],
      );
      const attempt = await db.query(
        "SELECT gestoque_stock.activate_invited_link($1,$2,$3) AS ok",
        [admin, initial, adminSid],
      );
      expect(attempt.rows[0].ok).toBe(false);
      const history = await db.query(
        "SELECT m.status,e.result FROM gestoque_stock.link_events e JOIN gestoque_stock.tenant_memberships m ON m.id=e.membership_id WHERE e.decision_id=$1 AND e.actor_id=$2",
        [initial, admin],
      );
      expect(history.rows).toEqual([{ status: "inactive", result: "denied" }]);
    } finally {
      await db.query("ROLLBACK");
    }
    expect((await send("M1-009", initial, userToken)).status).toBe(403);
    expect(
      (await Promise.all([send("M1-009", initial), send("M1-009", initial)]))
        .map((r) => r.status)
        .sort(),
    ).toEqual([200, 403]);
    expect(
      (await send("first_access_check", await issue("first_access_check", true), userToken)).status,
    ).toBe(200);
    const context = () =>
      db.query("SELECT id FROM gestoque_stock.establish_authenticated_tenant_context($1,$2)", [
        user,
        tenant,
      ]);
    expect((await context()).rowCount).toBe(1);
    await db.query("BEGIN");
    await db.query(
      "UPDATE gestoque_stock.onboarding_attestations SET revoked_at=now() WHERE id=$1",
      [requirement],
    );
    expect((await context()).rowCount).toBe(0);
    await db.query("ROLLBACK");
    expect((await send("suspend", await issue("suspend"))).status).toBe(200);
    previous = (
      await db.query(
        "SELECT id FROM gestoque_stock.identity_lifecycle_events WHERE membership_id=$1",
        [membership],
      )
    ).rows[0].id;
    expect((await send("M1-009", await linkDecision(null))).status).toBe(403);
    expect((await send("reactivate", await issue("reactivate"))).status).toBe(200);
    expect(
      (
        await db.query(
          "SELECT status,identity_measure FROM gestoque_stock.tenant_memberships WHERE id=$1",
          [membership],
        )
      ).rows,
    ).toEqual([{ status: "inactive", identity_measure: "revalidation_required" }]);
    const cutoff = (
      await db.query(
        "SELECT occurred_at FROM gestoque_stock.identity_lifecycle_events WHERE id=$1",
        [previous],
      )
    ).rows[0].occurred_at;
    const reactivated = (
      await db.query(
        "SELECT id,occurred_at FROM gestoque_stock.identity_lifecycle_events WHERE membership_id=$1 AND action='reactivate' AND result='success'",
        [membership],
      )
    ).rows[0];
    expect((await send("M1-009", await linkDecision(null))).status).toBe(403);
    expect((await send("M1-009", await linkDecision(reactivated.id))).status).toBe(200);
    const link = await db.query(
      "SELECT status,sessions_invalidated_at, (SELECT count(*) FROM gestoque_stock.membership_profiles WHERE membership_id=$1 AND revoked_at IS NULL) AS profiles FROM gestoque_stock.tenant_memberships WHERE id=$1",
      [membership],
    );
    expect(link.rows).toEqual([
      { status: "active", sessions_invalidated_at: cutoff, profiles: "0" },
    ]);
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [freshId, user]);
    const freshToken = "Bearer " + sessionFixture(user, freshId);
    previous = null;
    const check = await issue("first_access_check", true);
    expect((await send("first_access_check", check, userToken)).status).toBe(403);
    expect((await send("first_access_check", check, freshToken)).status).toBe(200);
    const getContext = (token: string) =>
      worker.fetch(
        new Request("https://gestoque.test/api/tenant-context", {
          method: "POST",
          headers: { authorization: token, "content-type": "application/json" },
          body: JSON.stringify({ tenantId: tenant }),
        }),
        {
          ...env,
          AUDIT_HYPERDRIVE: {
            connectionString: database().replace(
              "ci_user:ci_only_password",
              "ci_audit_context:ci_audit_only_password",
            ),
          },
        },
        {},
      );
    expect((await context()).rowCount).toBe(0);
    expect((await getContext(userToken)).status).toBe(403);
    expect((await getContext(freshToken)).status).toBe(200);
    const events = await db.query(
      "SELECT source,action,result FROM gestoque_stock.audit_history WHERE tenant_id=$1 AND actor_identity_id=$2",
      [tenant, admin],
    );
    for (const source of [
      "institutional_identity_events",
      "invited_membership_events",
      "invited_activation_events",
      "identity_lifecycle_events",
      "link_events",
    ])
      expect(events.rows.some((row) => row.source === source && row.result === "success")).toBe(
        true,
      );
    await db.query("DELETE FROM auth.sessions WHERE id=$1", [freshId]);
    expect((await getContext(freshToken)).status).toBe(403);
  } finally {
    vi.unstubAllGlobals();
    await publisher.end();
    await backend.end();
    await db.end();
  }
}, 15000);
