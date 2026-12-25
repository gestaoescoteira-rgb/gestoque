import { sessionFixture } from "./session.fixture";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { it, expect, beforeAll, vi } from "vitest";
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

beforeAll(async () => {
  const c = new Client({ connectionString: database() });
  await c.connect();
  try {
    // A read-only projection, exclusively in the disposable cluster. Never
    // replace an existing Auth schema or provision any provider account.
    await c.query(`BEGIN;
 CREATE SCHEMA auth;
 CREATE VIEW auth.users AS SELECT identity_id AS id,
 identity_id::text || '@example.invalid' AS email,
 CASE WHEN origin_tenant_id LIKE 'confirmed-%' THEN created_at END AS email_confirmed_at,
 NULL::timestamptz AS deleted_at,false AS is_anonymous
 FROM gestoque_stock.institutional_identities;
 COMMIT;`);
  } finally {
    await c.end();
  }
  return async () => {
    const db = new Client({ connectionString: database() });
    await db.connect();
    try {
      await db.query("BEGIN; DROP VIEW auth.users; DROP SCHEMA auth; COMMIT;");
    } finally {
      await db.end();
    }
  };
});

async function fixture(verified = true) {
  const connectionString = database();
  const identityId = randomUUID(),
    email = identityId + "@example.invalid";
  const c = new Client({ connectionString });
  await c.connect();
  try {
    await c.query("BEGIN");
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
  for (const secret of [
    email,
    recover.password,
    recover.captcha,
    recover.otp,
    access,
    "rotated-fixture",
  ])
    expect(JSON.stringify(rows)).not.toContain(secret);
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

it("runs the Worker credential boundary with isolated PostgreSQL and a controlled provider", async () => {
  const { s, change, email, recover, access, paths } = await fixture();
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
  } finally {
    vi.unstubAllGlobals();
  }
});
