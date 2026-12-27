// Synthetic database fixtures only. No calls to Auth, Workers or institutional services.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const url = new URL(process.env.TEST_DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.username, "ci_user");
assert.equal(url.pathname, "/gestoque_ci");
assert.equal(url.search, "");
const db = "gestoque_484_ci";
const installation = readFileSync("db/dev/inaugural_identity.sql", "utf8");
const nonce = randomUUID().replaceAll("-", "");
const checker = "check_" + nonce;
const outsider = "other_" + nonce;
const tenant = "gestoque-dev-audit-hml-001";
const connect = async (database) => {
  const client = new pg.Client({
    host: url.hostname,
    port: Number(url.port),
    user: url.username,
    password: url.password,
    database,
    statement_timeout: 10000,
  });
  await client.connect();
  return client;
};
const admin = await connect("postgres");
const sessions = [];
let created = false;
try {
  await admin.query("CREATE DATABASE " + db + " TEMPLATE gestoque_ci");
  created = true;
  const c = await connect(db);
  sessions.push(c);
  const one = async (client, sql, params) => (await client.query(sql, params)).rows[0];
  await c.query("SET search_path=gestoque_stock,pg_catalog");
  const actor = randomUUID();
  const legacy = randomUUID();
  await c.query(
    "INSERT INTO tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id) VALUES ($1,$2,'inactive',$3)",
    [legacy, tenant, actor],
  );
  const instrument = async (subject, verifier = actor, expired = false) => {
    const basis = randomUUID();
    await c.query(
      `INSERT INTO inaugural_instruments
      VALUES ($1,gen_random_uuid(),$2,$3,$4,$5::regrole,$5::text,$4,$5::regrole,$5::text,
        now()-interval '2 hours',now()+CASE WHEN $6 THEN interval '-1 hour' ELSE interval '1 hour' END)`,
      [basis, tenant, subject, verifier, checker, expired],
    );
    return basis;
  };
  // A session value, a matching tenant and a copied schema name cannot
  // substitute for an administrator's database-specific attestation.
  const rejectUnbound = async () => {
    await assert.rejects(c.query(installation), /Unbound DEV database/);
    await c.query("ROLLBACK");
    assert.equal(
      (await one(c, "SELECT to_regprocedure('inaugural_dev_bound()') IS NULL ok")).ok,
      true,
    );
  };
  await c.query("SET gestoque.inaugural_project='emrvuqswyutubfridwwz'");
  await rejectUnbound();
  await c.query("CREATE SCHEMA gestoque_dev_emrvuqswyutubfridwwz");
  await c.query(
    "COMMENT ON SCHEMA gestoque_dev_emrvuqswyutubfridwwz IS 'gestoque:48.4:emrvuqswyutubfridwwz:0:0'",
  );
  await rejectUnbound();
  const stamp = `DO $stamp$
DECLARE d oid; n oid;
BEGIN
  SELECT oid INTO STRICT d FROM pg_catalog.pg_database WHERE datname=current_database();
  SELECT oid INTO STRICT n FROM pg_catalog.pg_namespace WHERE nspname='gestoque_dev_emrvuqswyutubfridwwz';
  EXECUTE format('COMMENT ON SCHEMA gestoque_dev_emrvuqswyutubfridwwz IS %L',
    format('gestoque:48.4:emrvuqswyutubfridwwz:%s:%s',d,n));
END $stamp$;`;
  await c.query(stamp);
  await c.query("GRANT USAGE ON SCHEMA gestoque_dev_emrvuqswyutubfridwwz TO PUBLIC");
  await rejectUnbound();
  await c.query("REVOKE USAGE ON SCHEMA gestoque_dev_emrvuqswyutubfridwwz FROM PUBLIC");
  await c.query(installation);
  for (const role of [checker, outsider]) {
    await c.query("CREATE ROLE " + role + " LOGIN NOSUPERUSER NOBYPASSRLS");
    await c.query("GRANT USAGE ON SCHEMA gestoque_stock TO " + role);
    await c.query("GRANT EXECUTE ON FUNCTION apply_inaugural_identity(uuid,uuid) TO " + role);
  }
  const login = async (role) => {
    const client = await connect(db);
    sessions.push(client);
    await client.query("SET SESSION AUTHORIZATION " + role);
    return client;
  };
  const a = await login(checker),
    b = await login(checker),
    other = await login(outsider);
  const apply = async (client, ref, withdrawal = null) =>
    (
      await one(client, "SELECT gestoque_stock.apply_inaugural_identity($1,$2) ok", [
        ref,
        withdrawal,
      ])
    ).ok;
  const user = randomUUID(),
    second = randomUUID(),
    sid = randomUUID();
  const email = user + "@example.invalid";
  await c.query(
    `INSERT INTO auth.users(id,email,email_confirmed_at) VALUES
    ($1,$2,now()),($3,'second@example.invalid',now()),($4,'legacy@example.invalid',now())`,
    [user, email, second, legacy],
  );
  await c.query("INSERT INTO auth.sessions(id,user_id) VALUES($1,$2)", [sid, user]);
  await assert.rejects(instrument(user, user), { code: "23514" });
  const first = await instrument(user),
    rival = await instrument(second);
  await assert.rejects(a.query(stamp), { code: "42501" });
  await c.query("COMMENT ON SCHEMA gestoque_dev_emrvuqswyutubfridwwz IS NULL");
  await a.query("SET gestoque.inaugural_project='emrvuqswyutubfridwwz'");
  await assert.rejects(apply(a, first), { code: "42501" });
  await c.query(stamp);
  await c.query("UPDATE auth.users SET email_confirmed_at=NULL WHERE id=$1", [user]);
  assert.equal(await apply(a, first), false);
  await c.query("UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1", [user]);
  await c.query("GRANT gestoque_identity_publisher TO " + checker);
  await assert.rejects(apply(a, first), { code: "42501" });
  await c.query("REVOKE gestoque_identity_publisher FROM " + checker);
  assert.equal(await apply(other, first), false);
  assert.equal(await apply(a, await instrument(randomUUID())), false);
  assert.equal(await apply(a, await instrument(legacy)), false);
  assert.equal(await apply(a, await instrument(user, actor, true)), false);
  const cancelled = await instrument(user);
  assert.equal(await apply(a, cancelled, randomUUID()), true);
  assert.equal(await apply(a, cancelled), false);
  await c.query("BEGIN");
  await c.query(
    "INSERT INTO institutional_identities(identity_id,origin_tenant_id,created_by_identity_id) VALUES(gen_random_uuid(),$1,$2)",
    [tenant, actor],
  );
  await c.query("SET LOCAL SESSION AUTHORIZATION " + checker);
  assert.equal(await apply(c, first), false);
  await c.query("ROLLBACK");
  await assert.rejects(a.query("SELECT * FROM gestoque_stock.inaugural_instruments"), {
    code: "42501",
  });
  assert.equal(
    (
      await one(
        c,
        `SELECT bool_or(has_function_privilege(rolname,
    'apply_inaugural_identity(uuid,uuid)','EXECUTE')) AS allowed FROM pg_roles WHERE
    rolname IN ('gestoque_identity_publisher','anon','authenticated','gestoque_identity_backend',
      'gestoque_app','gestoque_credentials','gestoque_audit_writer','gestoque_root_context')`,
      )
    ).allowed,
    false,
  );
  await a.query("BEGIN");
  assert.equal(await apply(a, first), true);
  await a.query("ROLLBACK");
  assert.equal((await one(c, "SELECT count(*) n FROM institutional_identity_events")).n, "0");
  await a.query("BEGIN");
  assert.equal(await apply(a, first), true);
  const waiting = apply(b, rival);
  let blocked = false;
  for (let i = 0; i < 100 && !blocked; i++) {
    blocked = (
      await one(c, "SELECT $1::int=ANY(pg_blocking_pids($2)) blocked", [a.processID, b.processID])
    ).blocked;
    if (!blocked) await new Promise((resolve) => setTimeout(resolve, 10));
  }
  await a.query("COMMIT");
  assert.equal(await waiting, false);
  assert.equal(blocked, true);
  assert.equal(await apply(a, first), false);
  assert.deepEqual(
    (
      await c.query(
        "SELECT identity_id,status,created_by_identity_id FROM institutional_identities",
      )
    ).rows,
    [{ identity_id: user, status: "pre_registered", created_by_identity_id: actor }],
  );
  assert.equal(
    (await one(c, "SELECT count(*) n FROM tenant_memberships WHERE identity_id=$1", [user])).n,
    "0",
  );
  assert.equal(
    (
      await one(
        c,
        `SELECT count(*) n FROM inaugural_events e
    JOIN institutional_identity_events i ON e.registration=i.id WHERE e.event='registered'
    AND i.target_identity_id=$1 AND i.result='success'`,
        [user],
      )
    ).n,
    "1",
  );
  const check = async () =>
    one(
      c,
      `SELECT EXISTS(SELECT FROM credential_recipient($1)) AS eligible,
    session_after_cutoff($2,$3,NULL) AS session_ok`,
      [email, user, sid],
    );
  assert.deepEqual(await check(), { eligible: true, session_ok: true });
  // An authenticated pre-registration still has no tenant context. Use the
  // actual restricted roles, including the legacy credential boundary.
  await c.query("SET ROLE gestoque_audit_writer");
  const context = await c.query(
    "SELECT * FROM gestoque_stock.establish_authenticated_tenant_context($1,$2,$3)",
    [user, tenant, sid],
  );
  assert.equal(context.rowCount, 0);
  await c.query("RESET ROLE");
  await c.query("SET ROLE gestoque_credentials");
  const recipient = "SELECT * FROM gestoque_stock.credential_recipient($1)";
  assert.equal((await c.query(recipient, [email])).rowCount, 1);
  await assert.rejects(
    c.query("SELECT * FROM gestoque_stock.credential_recipient_before_484($1)", [email]),
    { code: "42501" },
  );
  assert.equal(await apply(other, first, randomUUID()), false);
  assert.equal(await apply(b, first, randomUUID()), true);
  assert.equal((await c.query(recipient, [email])).rowCount, 0);
  const audit = "SELECT gestoque_stock.audit_credential($1,$2,$3,$4) AS id";
  await assert.rejects(c.query(audit, [user, "refresh", "reserved", null]), { code: "42501" });
  for (const op of ["logout_global", "logout_local", "logout_others"]) {
    const reservation = await one(c, audit, [user, op, "reserved", null]);
    assert.ok(reservation.id);
    assert.ok((await one(c, audit, [user, op, "confirmed", reservation.id])).id);
  }
  await c.query("RESET ROLE");
  assert.deepEqual(await check(), { eligible: false, session_ok: false });
  assert.equal(
    (await one(c, "SELECT reserve_credential($1,'M1-026',NULL) ticket", [user])).ticket,
    null,
  );
  assert.equal(await apply(a, rival), false);
  await assert.rejects(c.query("DELETE FROM inaugural_events"), { code: "23514" });
  console.log(
    "48.4: isolation, independent admission, rollback, contention, audit and revocation passed",
  );
} finally {
  await Promise.all(sessions.map((client) => client.end()));
  if (created) {
    await admin.query("DROP DATABASE " + db);
    for (const role of [checker, outsider]) await admin.query("DROP ROLE IF EXISTS " + role);
  }
  await admin.end();
}
