import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { expect, it, vi } from "vitest";
import { publishIdentity } from "../../../scripts/publish-identity";
import worker from "../../server";
import { sessionFixture } from "./session.fixture";
import { hasCurrentOperationGrant } from "./operation-grants.server";
import { ORDINARY_USER } from "@/domain/access/root-identity";
import { findActiveTenantMembership } from "./tenant-membership-postgres.server";

it("enforces independent mandates and approvals across M1-012..019 without implicit grants", async () => {
  const url = process.env["TEST_DATABASE_URL"];
  if (url !== "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci")
    throw new Error("Disposable only");
  const db = new Client({ connectionString: url });
  const publisher = new Client({
    connectionString: url.replace("ci_user:ci_only_password", "ci_issuer:ci_issuer_only"),
  });
  await db.connect();
  await publisher.connect();
  try {
    const tenant = randomUUID(),
      issuer = randomUUID();
    const participant = async (t = tenant) => {
      const actor_id = randomUUID(),
        actor_profile = randomUUID(),
        membership = randomUUID();
      await db.query(
        "INSERT INTO gestoque_stock.tenant_memberships(id,identity_id,tenant_id,status,granted_by_identity_id) VALUES($1,$2,$3,'active',$4)",
        [membership, actor_id, t, issuer],
      );
      await db.query(
        "INSERT INTO gestoque_stock.membership_profiles(id,membership_id,profile_code,granted_by_identity_id) VALUES($1,$2,'administrador_tenant',$3)",
        [actor_profile, membership, issuer],
      );
      return { actor_id, actor_profile, membership };
    };
    const admin = await participant(),
      one = await participant(),
      two = await participant(),
      other = await participant(randomUUID());
    const subject = randomUUID(),
      target = randomUUID();
    await db.query(
      "INSERT INTO gestoque_stock.tenant_memberships(id,identity_id,tenant_id,status,granted_by_identity_id) VALUES($1,$2,$3,'active',$4)",
      [target, subject, tenant, issuer],
    );
    await db.query(
      "INSERT INTO gestoque_stock.identity_publishers(principal,tenant_id,issuer_id,kind,basis,valid_until) SELECT 'ci_issuer',$1,$2,k,gen_random_uuid(),now()+interval '1 day' FROM unnest(ARRAY['management','competence','approval','entitlement']) k",
      [tenant, issuer],
    );
    const publish = async (kind: string, action: string, data: object = {}) =>
      (
        await publishIdentity(publisher, kind, {
          tenant_id: tenant,
          action,
          basis: randomUUID(),
          reason: "fixture",
          actor_id: admin.actor_id,
          actor_profile: admin.actor_profile,
          expires: new Date(Date.now() + 3600000),
          organizational_scope: "E3",
          data_scope: "S2",
          ...data,
        })
      ).id;
    const decision = async (action: string, data: object = {}) =>
      publish("management", action, {
        target,
        competence_id: await publish("competence", action, { duty: "execute" }),
        ...data,
      });
    const approve = async (decision_id: string, actor: typeof admin, action = "M1-013") => {
      const person = { actor_id: actor.actor_id, actor_profile: actor.actor_profile };
      const competence_id = await publish("competence", action, { ...person, duty: "approve" });
      await publish("approval", action, { ...person, decision_id, competence_id });
      return competence_id;
    };
    vi.stubGlobal("fetch", async () => Response.json({ id: admin.actor_id, is_anonymous: false }));
    let sid = randomUUID();
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [sid, admin.actor_id]);

    const send = async (action: string, reference: string) =>
      worker.fetch(
        new Request("https://gestoque.test/api/identity", {
          method: "POST",
          headers: {
            origin: "https://gestoque.test",
            authorization: "Bearer " + sessionFixture(admin.actor_id, sid),
            "CF-Connecting-IP": "192.0.2.4",
            "content-type": "application/json",
          },
          body: JSON.stringify({ action, reference }),
        }),
        {
          SUPABASE_URL: "https://example.supabase.co",
          SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
          IDENTITY_HYPERDRIVE: {
            connectionString: url.replace(
              "ci_user:ci_only_password",
              "ci_identity:ci_identity_only",
            ),
          },
          CREDENTIAL_ORIGIN_LIMIT: { limit: async () => ({ success: true }) },
        },
        {},
      );
    const execute = async (action: string, data: object = {}) =>
      send(action, await decision(action, data));
    await expect(
      publish("competence", "M1-012", { duty: "execute", data_scope: "S4" }),
    ).rejects.toThrow();
    expect((await execute("M1-012", { target: other.membership })).status).toBe(403);
    expect(
      (await execute("M1-013", { target: admin.membership, profile_code: "solicitante" })).status,
    ).toBe(403);
    // Hold the target until Supabase authentication has completed. Revoke
    // the session on an independent connection before the decision can run.
    const waitForBlockedRequest = () =>
      vi.waitFor(
        async () =>
          expect(
            (
              await db.query(
                "SELECT FROM pg_locks WHERE NOT granted AND pg_backend_pid()=ANY(pg_blocking_pids(pid))",
              )
            ).rowCount,
          ).toBe(1),
        { timeout: 3000 },
      );
    const pendingRead = await decision("M1-012");
    await db.query("BEGIN");
    let result: Promise<Response>;
    try {
      await db.query("SELECT id FROM gestoque_stock.tenant_memberships WHERE id=$1 FOR UPDATE", [
        target,
      ]);
      result = send("M1-012", pendingRead);
      await waitForBlockedRequest();
      await db.query("DELETE FROM auth.sessions WHERE id=$1", [sid]);
      await db.query("COMMIT");
    } catch (e) {
      await db.query("ROLLBACK");
      throw e;
    }
    expect((await result).status).toBe(403);
    expect(
      (
        await db.query("SELECT result FROM gestoque_stock.audit_history WHERE reference_id=$1", [
          pendingRead,
        ])
      ).rows,
    ).toEqual([{ result: "denied" }]);
    sid = randomUUID();
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [sid, admin.actor_id]);
    const pendingWrite = await decision("M1-013", { profile_code: "solicitante" });
    await db.query("BEGIN");
    try {
      await db.query("UPDATE auth.sessions SET not_after=clock_timestamp() WHERE id=$1", [sid]);
      result = send("M1-013", pendingWrite);
      await waitForBlockedRequest();
      await db.query("COMMIT");
    } catch (e) {
      await db.query("ROLLBACK");
      throw e;
    }
    expect((await result).status).toBe(403);
    expect(
      (
        await db.query(
          "SELECT actor_identity_id,tenant_id,result FROM gestoque_stock.audit_history WHERE reference_id=$1",
          [pendingWrite],
        )
      ).rows,
    ).toEqual([{ actor_identity_id: admin.actor_id, tenant_id: tenant, result: "denied" }]);
    expect(
      (
        await db.query("SELECT FROM gestoque_stock.membership_profiles WHERE membership_id=$1", [
          target,
        ])
      ).rowCount,
    ).toBe(0);
    sid = randomUUID();
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [sid, other.actor_id]);
    expect((await send("M1-012", pendingRead)).status).toBe(403);
    sid = randomUUID();
    await db.query("INSERT INTO auth.sessions(id,user_id) VALUES ($1,$2)", [sid, admin.actor_id]);
    expect((await send("M1-012", pendingRead)).status).toBe(200);
    const at = { profile_code: "administrador_tenant" };
    const ref = await decision("M1-013", at);
    await approve(ref, admin);
    await approve(ref, one);
    await expect(approve(ref, one)).rejects.toThrow();
    await approve(await decision("M1-013", at), two);
    expect((await send("M1-013", ref)).status).toBe(403);
    const expired = await approve(ref, two);
    await publish("competence", "M1-013", { revoke: expired });
    expect((await send("M1-013", ref)).status).toBe(403);
    const wrongDuty = await publish("competence", "M1-013", { duty: "approve" });
    expect(
      (await execute("M1-013", { profile_code: "solicitante", competence_id: wrongDuty })).status,
    ).toBe(403);
    const future = await publish("competence", "M1-013", {
      duty: "execute",
      starts: new Date(Date.now() + 60000),
    });
    expect(
      (await execute("M1-013", { profile_code: "solicitante", competence_id: future })).status,
    ).toBe(403);
    const valid = await decision("M1-013", at);
    await approve(valid, one);
    await approve(valid, two);
    await db.query("BEGIN");
    try {
      await db.query("SET LOCAL ROLE gestoque_identity_backend");
      const trial = await db.query(
        "SELECT gestoque_stock.manage_access($1,$2,'M1-013',$3) AS result",
        [admin.actor_id, sid, valid],
      );
      expect(trial.rows[0].result).toMatchObject({ recorded: true, accessGranted: false });
      // A concurrent invalidation must serialize behind the validated write.
      const observer = new Client({ connectionString: url });
      await observer.connect();
      try {
        await expect(
          observer.query("SELECT id FROM auth.sessions WHERE id=$1 FOR UPDATE NOWAIT", [sid]),
        ).rejects.toMatchObject({ code: "55P03" });
      } finally {
        await observer.end();
      }
      await db.query("RESET ROLE");
      expect(
        (await db.query("SELECT FROM gestoque_stock.audit_history WHERE reference_id=$1", [valid]))
          .rowCount,
      ).toBe(1);
    } finally {
      await db.query("ROLLBACK");
    }
    expect(
      (await db.query("SELECT FROM gestoque_stock.access_history WHERE reference_id=$1", [valid]))
        .rowCount,
    ).toBe(0);
    expect(
      (
        await db.query("SELECT FROM gestoque_stock.membership_profiles WHERE membership_id=$1", [
          target,
        ])
      ).rowCount,
    ).toBe(0);
    expect(
      (await Promise.all([send("M1-013", valid), send("M1-013", valid)]))
        .map((r) => r.status)
        .sort(),
    ).toEqual([200, 403]);
    const audit = await db.query(
      "SELECT actor_identity_id,tenant_id,action,result FROM gestoque_stock.audit_history WHERE reference_id=$1 ORDER BY result",
      [valid],
    );
    expect(audit.rows).toEqual(
      ["denied", "success"].map((result) => ({
        actor_identity_id: admin.actor_id,
        tenant_id: tenant,
        action: "M1-013",
        result,
      })),
    );
    await expect(
      publisher.query("SELECT * FROM gestoque_stock.audit_history"),
    ).rejects.toMatchObject({ code: "42501" });
    const exposed = await db.query(`SELECT rolname FROM pg_roles WHERE rolname IN
      ('anon','authenticated','gestoque_app','gestoque_audit_writer','gestoque_identity_backend','gestoque_identity_publisher','gestoque_credentials')
      AND has_table_privilege(rolname,'gestoque_stock.audit_history','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')`);
    expect(exposed.rows).toEqual([]);
    await expect(
      db.query("DELETE FROM gestoque_stock.audit_history WHERE reference_id=$1", [valid]),
    ).rejects.toMatchObject({ code: "55000" });
    await expect(
      db.query("UPDATE gestoque_stock.access_history SET success=false WHERE reference_id=$1", [
        valid,
      ]),
    ).rejects.toThrow();
    const list = async (action: string) =>
      ((await (await execute(action)).json()) as { assignments: { id: string }[] }).assignments;
    const target_profile = (await list("M1-012"))[0]!.id;
    expect(await list("M1-016")).toEqual([]);
    const app = {
      HYPERDRIVE: {
        connectionString: url.replace(
          "ci_user:ci_only_password",
          "gestoque_app:ci_app_only_password",
        ),
      },
    };
    const identity = { kind: ORDINARY_USER, userId: subject } as const;
    const membership = await findActiveTenantMembership(app, subject, tenant);
    const current = () =>
      hasCurrentOperationGrant(
        app,
        { identity, tenantId: tenant, membership: membership! },
        {
          operation: "PER-030",
          profile: "administrador_tenant",
          organizationalScope: "E3",
          dataScope: "S2",
        },
      );
    const permission = "PER-030";
    const add = await decision("M1-017", { target_profile, permission });
    expect((await send("M1-017", add)).status).toBe(403);
    await publish("entitlement", "M1-017", { decision_id: add, permission });
    expect((await send("M1-017", add)).status).toBe(200);
    expect(await current()).toBe(true);
    const grant_id = (await list("M1-016"))[0]!.id;
    const change = await decision("M1-018", { target_profile, grant_id, permission });
    await publish("entitlement", "M1-018", { decision_id: change, permission });
    expect((await send("M1-018", change)).status).toBe(200);
    const revised = (await list("M1-016"))[0]!.id;
    expect(revised).not.toBe(grant_id);
    expect((await execute("M1-019", { target_profile, grant_id: revised })).status).toBe(200);
    expect(await current()).toBe(false);
    const again = await decision("M1-017", { target_profile, permission });
    const evidence = await publish("entitlement", "M1-017", { decision_id: again, permission });
    expect((await send("M1-017", again)).status).toBe(200);
    await publish("entitlement", "M1-017", { revoke: evidence });
    expect(
      (
        await db.query(
          "SELECT actor_identity_id FROM gestoque_stock.audit_history WHERE entity_id=$1 AND tenant_id=$2 AND action='revoke'",
          [evidence, tenant],
        )
      ).rows,
    ).toEqual([{ actor_identity_id: issuer }]);
    expect(await current()).toBe(false);
    const replace = await decision("M1-014", { target_profile, profile_code: "solicitante" });
    expect((await send("M1-014", replace)).status).toBe(403);
    await approve(replace, one, "M1-014");
    await approve(replace, two, "M1-014");
    expect((await send("M1-014", replace)).status).toBe(200);
    expect(
      (await execute("M1-015", { target_profile: (await list("M1-012"))[0]!.id })).status,
    ).toBe(200);
    const pending = await decision("M1-013", { profile_code: "solicitante" });
    await db.query(
      "UPDATE gestoque_stock.tenant_memberships SET sessions_invalidated_at=clock_timestamp() WHERE id=$1",
      [target],
    );
    expect((await send("M1-013", pending)).status).toBe(403);
    expect(await list("M1-012")).toEqual([]);
  } finally {
    vi.unstubAllGlobals();
    await publisher.end();
    await db.end();
  }
}, 20000);
