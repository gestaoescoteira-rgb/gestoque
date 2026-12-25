import { sessionFixture } from "./session.fixture";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { it, expect, beforeAll } from "vitest";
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
      HYPERDRIVE: { connectionString },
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
