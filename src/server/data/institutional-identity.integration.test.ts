import { sessionFixture } from "./session.fixture";
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { Client, type QueryResult } from "pg";
import {
  changeIdentityLifecycleInTransaction as change,
  type LifecycleSource,
} from "./identity-lifecycle.server";
import {
  associateInvitedIdentityInTransaction as associate,
  checkInvitedOnboardingInTransaction as onboarding,
  type AssociationSource,
  type ActivationSource,
  recordInvitedActivationInTransaction as transition,
} from "./invited-membership.server";
import {
  recordInvitationInTransaction as processInvitation,
  type InvitationSource,
} from "./institutional-invitation.server";
import {
  consultInstitutionalIdentityInTransaction,
  registerInstitutionalIdentityInTransaction,
} from "./institutional-identity.server";

const connectionString = process.env["TEST_DATABASE_URL"];
const disposableUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";

async function withClient<T>(callback: (client: Client) => Promise<T>): Promise<T> {
  if (connectionString !== disposableUrl) {
    throw new Error("TEST_DATABASE_URL must target the disposable PostgreSQL database");
  }
  const client = new Client({ connectionString });
  await client.connect();
  try {
    return await callback(client);
  } finally {
    await client.end();
  }
}

function newContext() {
  return {
    actorIdentityId: randomUUID(),
    tenantId: `ci-identity-${randomUUID()}`,
    subjectIdentityId: randomUUID(),
  };
}

// Structural fixture only. No provider identity, session or authority is issued.
function auth(id: string) {
  return {
    env: {
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    },
    authorization: "Bearer " + sessionFixture(id),
    request: async () => Response.json({ id, is_anonymous: false }),
  };
}
function invitationFixture() {
  const invitation = { ...newContext(), invitationId: randomUUID(), intentId: randomUUID() };
  const recipient = { ...invitation, actorIdentityId: invitation.subjectIdentityId };
  const expiresAt = new Date(Date.now() + 60000);
  const proofUntil = new Date(expiresAt);
  const deliveries: string[] = [];
  const source: InvitationSource = {
    async stageDelivery(_client, _input, secret) {
      deliveries.push(secret);
    },
    async lockCurrent(_c, operation, input) {
      const proof = {
        ...input,
        proofId: randomUUID(),
        purpose: "fixture",
        expiresAt,
        proofUntil,
        accountEligible: true,
        intentCurrent: true,
        cancelled: false,
      } as const;
      return operation !== "M1-025" &&
        !(operation === "M1-021" && input.actorIdentityId === input.subjectIdentityId)
        ? { ...proof, operation, role: "AT", organization: "E3", data: "S2" }
        : { ...proof, operation, role: "recipient", organization: "E0", data: "S0" };
    },
  };
  const record = (
    c: Client,
    op: Parameters<typeof processInvitation>[1],
    key: typeof invitation,
    port?: InvitationSource,
    secret = deliveries.at(-1) ?? "",
    decision: "accept" | "refuse" = "accept",
  ) => processInvitation(c, op, key, auth(key.actorIdentityId), port, { decision, secret });
  return { invitation, recipient, source, proofUntil, expiresAt, deliveries, record };
}

const recorded = { recorded: true, accessGranted: false };
const denied = { recorded: false, accessGranted: false };

it("requires an independent PER-031 decision after acceptance and keeps onboarding inactive", async () => {
  const { invitation: i, recipient: r, source, record } = invitationFixture();
  await withClient(async (c) => {
    await c.query("BEGIN");
    try {
      await registerInstitutionalIdentityInTransaction(c, i);
      const {
        rows: [grant],
      } = await c.query(
        `WITH admin AS (
 INSERT INTO gestoque_stock.tenant_memberships (identity_id,tenant_id,status,granted_by_identity_id)
 VALUES ($1,$2,'active',$3) RETURNING id), profile AS (
 INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
 SELECT id,'administrador_tenant',$3 FROM admin RETURNING id)
 INSERT INTO gestoque_stock.operation_grants (membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
 SELECT id,'PER-031','E3','S2',$3 FROM profile RETURNING id`,
        [i.actorIdentityId, i.tenantId, randomUUID()],
      );
      const decision: AssociationSource = {
        async lockDecision() {
          return {
            action: "M1-008",
            subjectId: i.subjectIdentityId,
            invitationId: i.invitationId,
            intentId: i.intentId,
            proofId: randomUUID(),
            grantId: grant.id,
            proofUntil: new Date(Date.now() + 60000),
            status: "inactive",
            validFrom: null,
            validUntil: null,
            principalAdministrator: false,
            tenantExists: true,
            intentCurrent: true,
            operation: "PER-031",
            actorIdentityId: i.actorIdentityId,
            tenantId: i.tenantId,
            resourceTenantId: i.tenantId,
            profiles: ["administrador_tenant"],
            permissionGranted: true,
            organizationalScope: "E3",
            dataScope: "S2",
            organizationalScopeVerified: true,
            dataScopeVerified: true,
            stateVerified: true,
            authorityVerified: true,
            segregationVerified: true,
            auditReady: true,
            incompatibleIdentityIds: [],
          };
        },
      };
      const admin = auth(i.actorIdentityId),
        user = auth(i.subjectIdentityId);
      expect(await record(c, "M1-020", i, source)).toEqual(recorded);
      expect(await associate(c, i, admin, decision)).toEqual(denied);
      expect(await record(c, "M1-025", r, source)).toEqual(recorded);
      expect(await associate(c, i, admin)).toEqual(denied);
      expect(await associate(c, { ...i, tenantId: "foreign" }, admin, decision)).toEqual(denied);
      expect(await associate(c, i, user, decision)).toEqual(denied);
      expect(await onboarding(c, r, user)).toEqual(denied);
      await c.query("SAVEPOINT revoke_grant");
      await c.query(
        "UPDATE gestoque_stock.operation_grants SET revoked_at=clock_timestamp() WHERE id=$1",
        [grant.id],
      );
      expect(await associate(c, i, admin, decision)).toEqual(denied);
      await c.query("ROLLBACK TO SAVEPOINT revoke_grant");
      await withClient(async (blocker) => {
        await blocker.query("BEGIN");
        await blocker.query(
          `INSERT INTO gestoque_stock.tenant_memberships
          (identity_id,tenant_id,status,granted_by_identity_id)
          VALUES($1,$2,'inactive',$3)`,
          [i.subjectIdentityId, i.tenantId, i.actorIdentityId],
        );
        const {
          rows: [session],
        } = await c.query(
          "SELECT pg_backend_pid() AS pid, clock_timestamp()+interval '1 second' AS deadline",
        );
        const pending = associate(c, i, admin, {
          async lockDecision(client, target) {
            const proof = await decision.lockDecision(client, target);
            return proof && { ...proof, proofUntil: session.deadline };
          },
        });
        for (;;) {
          const {
            rows: [state],
          } = await blocker.query(
            "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS waiting,clock_timestamp()<$2 AS current",
            [session.pid, session.deadline],
          );
          expect(state.current).toBe(true);
          if (state.waiting) break;
          await blocker.query("SELECT pg_sleep(0.01)");
        }
        await blocker.query("SELECT pg_sleep_until($1)", [session.deadline]);
        await blocker.query("ROLLBACK");
        expect(await pending).toEqual(denied);
      });
      expect(await associate(c, i, admin, decision)).toEqual(recorded);
      expect(await associate(c, i, admin, decision)).toEqual(denied);
      expect(await onboarding(c, r, admin)).toEqual(denied);
      expect(await onboarding(c, r, user)).toEqual(recorded);
      const links = await c.query(
        `SELECT m.status,p.id AS profile FROM gestoque_stock.tenant_memberships m LEFT JOIN gestoque_stock.membership_profiles p ON p.membership_id=m.id WHERE m.identity_id=$1`,
        [i.subjectIdentityId],
      );
      expect(links.rows).toEqual([{ status: "inactive", profile: null }]);
      await c.query("SAVEPOINT lifecycle");
      const enableLink =
        "UPDATE gestoque_stock.tenant_memberships SET status='active' WHERE identity_id=$1";
      await expect(c.query(enableLink, [i.subjectIdentityId])).rejects.toMatchObject({
        code: "23514",
      });
      await c.query("ROLLBACK TO lifecycle");
      const authorization = await decision.lockDecision(c, i);
      if (!authorization) throw new Error("Missing test administrator");
      const requirementsId = randomUUID(),
        proofId = randomUUID();
      const authority = await c.query(
        `INSERT INTO gestoque_stock.operation_grants
      (membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
      SELECT membership_profile_id,'PER-030','E3','S2',granted_by_identity_id
      FROM gestoque_stock.operation_grants WHERE id=$1 RETURNING id`,
        [grant.id],
      );
      const grantId = authority.rows[0].id;
      const requirements = {
        ...r,
        identityVerified: true,
        proofId: requirementsId,
        proofUntil: authorization.proofUntil,
        requirementsSatisfied: true,
        intentCurrent: true,
        unblocked: true,
      };
      const evidence: ActivationSource = {
        async lockRequirements() {
          return requirements;
        },
        async lockAuthorization() {
          return {
            ...authorization,
            action: "M1-004",
            operation: "PER-030",
            grantId,
            requirementsId,
            proofId,
            reason: "fixture",
          };
        },
      };
      const activate = () => transition(c, "M1-004", i, admin, evidence);
      const first = () => transition(c, "first_access_check", r, user, evidence);
      expect(await activate()).toEqual(denied);
      expect(await transition(c, "onboarding", r, user)).toEqual(denied);
      requirements.requirementsSatisfied = false;
      expect(await transition(c, "onboarding", r, user, evidence)).toEqual(denied);
      requirements.requirementsSatisfied = true;
      expect(await transition(c, "onboarding", r, user, evidence)).toEqual(recorded);
      expect(await transition(c, "M1-004", r, user, evidence)).toEqual(denied);
      expect(await transition(c, "M1-004", { ...i, tenantId: "foreign" }, admin, evidence)).toEqual(
        denied,
      );
      expect(await activate()).toEqual(recorded);
      expect(await activate()).toEqual(denied);
      expect(await consultInstitutionalIdentityInTransaction(c, i)).toMatchObject({
        status: "active",
      });
      expect(await first()).toEqual(denied);
      await c.query(enableLink, [i.subjectIdentityId]);
      const context = () =>
        c.query("SELECT id FROM gestoque_stock.establish_authenticated_tenant_context($1,$2)", [
          i.subjectIdentityId,
          i.tenantId,
        ]);
      expect((await context()).rowCount).toBe(0);
      expect(await first()).toEqual(recorded);
      expect((await context()).rowCount).toBe(1);
      await c.query("SAVEPOINT expired_requirements");
      requirements.proofUntil = new Date(0);
      expect(await first()).toEqual(denied);
      expect((await context()).rowCount).toBe(0);
      await c.query("ROLLBACK TO expired_requirements");
      requirements.proofUntil = authorization.proofUntil;
      await c.query(
        "UPDATE gestoque_stock.operation_grants SET revoked_at=clock_timestamp() WHERE id=$1",
        [grantId],
      );
      expect((await context()).rowCount).toBe(0);
      expect(await first()).toEqual(denied);
      const audit = await c.query(
        "SELECT result,count(*)::int AS total FROM gestoque_stock.invited_activation_events WHERE invitation_id=$1 AND NOT access_granted GROUP BY result ORDER BY result",
        [i.invitationId],
      );
      expect(audit.rows).toEqual([
        { result: "denied", total: 8 },
        { result: "success", total: 3 },
      ]);
      await c.query("ROLLBACK TO lifecycle");
      expect(await consultInstitutionalIdentityInTransaction(c, i)).toMatchObject({
        status: "pre_registered",
      });
      await c.query(
        "UPDATE gestoque_stock.tenant_memberships SET granted_by_identity_id=$1 WHERE identity_id=$2 AND tenant_id=$3",
        [randomUUID(), i.subjectIdentityId, i.tenantId],
      );
      expect(await onboarding(c, r, user)).toEqual(denied);
      expect(
        (
          await c.query(
            "SELECT FROM gestoque_stock.invited_membership_events WHERE invitation_id=$1 AND result='success' AND NOT access_granted",
            [i.invitationId],
          )
        ).rowCount,
      ).toBe(2);
    } finally {
      await c.query("ROLLBACK");
    }
    expect(
      (
        await c.query("SELECT FROM gestoque_stock.tenant_memberships WHERE identity_id=$1", [
          i.subjectIdentityId,
        ])
      ).rowCount,
    ).toBe(0);
  });
});

it("limits invitation views and rotates a single-use mechanism on renewal", async () => {
  const {
    invitation: i,
    recipient: r,
    record,
    source,
    deliveries,
    expiresAt,
  } = invitationFixture();
  await withClient(async (c) => {
    await c.query("BEGIN");
    try {
      await registerInstitutionalIdentityInTransaction(c, i);
      await expect(
        record(c, "M1-020", i, {
          ...source,
          async stageDelivery() {
            throw new Error("staging failed");
          },
        }),
      ).rejects.toThrow("staging failed");
      expect((await c.query(history, [i.invitationId])).rowCount).toBe(0);
      expect(await record(c, "M1-020", i, source)).toEqual(recorded);
      const view = {
        invitationId: i.invitationId,
        tenantId: i.tenantId,
        purpose: "fixture",
        status: "pending",
        validUntil: expiresAt.toISOString(),
      };
      for (const key of [i, r])
        expect(await record(c, "M1-021", key, source)).toEqual({ ...recorded, invitation: view });
      expect(await processInvitation(c, "M1-021", r, auth(randomUUID()), source)).toEqual(denied);
      expect(await record(c, "M1-021", { ...i, tenantId: "other" }, source)).toEqual(denied);
      for (const op of ["M1-022", "M1-023"] as const)
        expect(await record(c, op, i, source)).toEqual(denied);
      expect(deliveries).toHaveLength(1);
      expiresAt.setTime(expiresAt.getTime() + 60000);
      expect(await record(c, "M1-023", i, source)).toEqual(recorded);
      expect(new Set(deliveries).size).toBe(2);
      expect(await record(c, "M1-025", r, source, deliveries[0])).toEqual(denied);
      expect(await record(c, "M1-025", r, source, deliveries[1], "refuse")).toEqual(recorded);
      expect(await record(c, "M1-025", r, source)).toEqual(denied);
      expect(await record(c, "M1-024", i, source)).toEqual(denied);
      expect(await record(c, "M1-021", i, source)).toEqual({
        ...recorded,
        invitation: { ...view, status: "refused", validUntil: expiresAt.toISOString() },
      });
      const events = await c.query(
        "SELECT * FROM gestoque_stock.institutional_invitation_events WHERE invitation_id=$1",
        [i.invitationId],
      );
      for (const secret of deliveries) expect(JSON.stringify(events.rows)).not.toContain(secret);
      expect(events.rows.every((row) => row.accepted_id === null)).toBe(true);
    } finally {
      await c.query("ROLLBACK");
    }
  });
});

it("shares resend and renewal limits across issuers without consuming quota on rollback", async () => {
  const { invitation: i, source, record, expiresAt, deliveries } = invitationFixture();
  const other = { ...i, actorIdentityId: randomUUID() };
  await withClient(async (c) => {
    await c.query("BEGIN");
    await registerInstitutionalIdentityInTransaction(c, i);
    // Historical deliveries exercise the interval without changing the database clock.
    let previous: string | null = null;
    for (const [index, op] of ["M1-020", "M1-022", "M1-022", "M1-023", "M1-022"].entries()) {
      if (index === 4) await c.query("SAVEPOINT third_send");
      const event: QueryResult<{ id: string }> = await c.query(
        `INSERT INTO gestoque_stock.institutional_invitation_events
        (operation,invitation_id,tenant_id,actor_id,recipient_id,intent_id,occurred_at,
         result,proof_id,purpose,valid_until,previous_id,mechanism_hash)
        VALUES ($1,$2,$3,$4,$5,$6,clock_timestamp()-$7::interval,'success',gen_random_uuid(),
          'fixture',$8,$9,sha256(gen_random_uuid()::text::bytea)) RETURNING id`,
        [
          op,
          i.invitationId,
          i.tenantId,
          i.actorIdentityId,
          i.subjectIdentityId,
          i.intentId,
          `${5 - index} hours`,
          index < 3 ? new Date(expiresAt.getTime() - 30000) : expiresAt,
          previous,
        ],
      );
      expect(event.rowCount).toBe(1);
      previous = event.rows[0]?.id ?? null;
    }
    expect(await record(c, "M1-022", other, source)).toEqual(denied);
    expiresAt.setTime(expiresAt.getTime() + 60000);
    expect(await record(c, "M1-023", other, source)).toEqual(denied);
    expect(deliveries).toHaveLength(0);
    await c.query("ROLLBACK TO SAVEPOINT third_send");
    expiresAt.setTime(expiresAt.getTime() - 60000);
    await c.query("COMMIT");
    await c.query("BEGIN");
    expect(await record(c, "M1-022", other, source)).toEqual(recorded);
    await withClient(async (contender) => {
      await contender.query("BEGIN");
      const pid = (await contender.query("SELECT pg_backend_pid() AS id")).rows[0].id;
      const pending = record(contender, "M1-022", i, source);
      let blocked = false;
      for (let attempt = 0; attempt < 100 && !blocked; attempt++) {
        blocked = (
          await c.query(
            "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS waiting FROM pg_sleep(0.01)",
            [pid],
          )
        ).rows[0].waiting;
      }
      await c.query("COMMIT");
      expect(await pending).toEqual(denied);
      expect(blocked).toBe(true);
      expect(deliveries).toHaveLength(1);
      await contender.query("ROLLBACK");
    });
  });
});

it("serializes competing renewals and allows retry after failed delivery staging", async () => {
  const { invitation: i, record, source, expiresAt, deliveries } = invitationFixture();
  await withClient(async (c) => {
    await c.query("BEGIN");
    await registerInstitutionalIdentityInTransaction(c, i);
    expect(await record(c, "M1-020", i, source)).toEqual(recorded);
    await c.query("COMMIT");
    await c.query("BEGIN");
    expiresAt.setTime(expiresAt.getTime() + 60000);
    await expect(
      record(c, "M1-023", i, {
        ...source,
        async stageDelivery() {
          throw new Error("staging failed");
        },
      }),
    ).rejects.toThrow("staging failed");
    expect(await record(c, "M1-023", i, source)).toEqual(recorded);
    await withClient(async (other) => {
      await other.query("BEGIN");
      expiresAt.setTime(expiresAt.getTime() + 60000);
      const pending = record(other, "M1-023", { ...i, actorIdentityId: randomUUID() }, source);
      await c.query("COMMIT");
      expect(await pending).toEqual(denied);
      expect(deliveries).toHaveLength(2);
      await other.query("ROLLBACK");
    });
  });
});

it("applies the 72-hour invitation default and serializes cancellation against acceptance", async () => {
  const { invitation: i, recipient: r, record, source } = invitationFixture();
  const standard: InvitationSource = {
    ...source,
    async lockCurrent(c, op, key) {
      const proof = await source.lockCurrent(c, op, key);
      return proof && { ...proof, expiresAt: null };
    },
  };
  await withClient(async (c) => {
    await c.query("BEGIN");
    await registerInstitutionalIdentityInTransaction(c, i);
    expect(await record(c, "M1-020", i, standard)).toEqual(recorded);
    const time = await c.query(
      "SELECT valid_until=date_trunc('milliseconds',occurred_at)+interval '72 hours' AS correct FROM gestoque_stock.institutional_invitation_events WHERE issued_id=$1",
      [i.invitationId],
    );
    expect(time.rows).toEqual([{ correct: true }]);
    await c.query("COMMIT");
    await c.query("BEGIN");
    expect(await record(c, "M1-024", i, standard)).toEqual(recorded);
    await withClient(async (other) => {
      await other.query("BEGIN");
      const pending = record(other, "M1-025", r, standard);
      await c.query("COMMIT");
      expect(await pending).toEqual(denied);
      expect(await record(other, "M1-021", r, standard)).toMatchObject({
        invitation: { status: "cancelled" },
      });
      await other.query("ROLLBACK");
    });
  });
});
const history =
  "SELECT operation,result,access_granted FROM gestoque_stock.institutional_invitation_events WHERE invitation_id=$1";

it("binds invitations to the verified subject, origin, intent and deadline without activation", async () => {
  const {
    invitation: i,
    recipient: r,
    source,
    expiresAt,
    proofUntil,
    record,
  } = invitationFixture();
  await withClient(async (c) => {
    await c.query("BEGIN");
    try {
      expect(await record(c, "M1-020", i, source)).toEqual(denied);
      await registerInstitutionalIdentityInTransaction(c, i);
      expect(await record(c, "M1-020", i)).toEqual(denied);
      expect(await record(c, "M1-020", { ...i, tenantId: "other" }, source)).toEqual(denied);
      expect(await record(c, "M1-025", r, source)).toEqual(denied);
      expect(await record(c, "M1-020", i, source)).toEqual(recorded);
      expect(await record(c, "M1-020", i, source)).toEqual(denied);
      for (const input of [i, { ...r, tenantId: "other" }, { ...r, intentId: randomUUID() }]) {
        expect(await record(c, "M1-025", input, source)).toEqual(denied);
      }
      const end = expiresAt.getTime();
      expiresAt.setTime(end + 1);
      expect(await record(c, "M1-025", r, source)).toEqual(denied);
      expiresAt.setTime(end);
      proofUntil.setTime(0);
      expect(await record(c, "M1-025", r, source)).toEqual(denied);
      proofUntil.setTime(end);
      expect(await record(c, "M1-025", r, source)).toEqual(recorded);
      expect(await record(c, "M1-025", r, source)).toEqual(denied);
      const events = await c.query(history, [i.invitationId]);
      expect(events.rows.filter((row) => row.result === "success")).toHaveLength(2);
      expect(events.rows.filter((row) => row.result === "denied")).toHaveLength(11);
      expect(events.rows.every((row) => row.access_granted === false)).toBe(true);
      expect((await consultInstitutionalIdentityInTransaction(c, i))?.status).toBe(
        "pre_registered",
      );
      expect(
        (
          await c.query("SELECT FROM gestoque_stock.tenant_memberships WHERE identity_id=$1", [
            i.subjectIdentityId,
          ])
        ).rowCount,
      ).toBe(0);
    } finally {
      await c.query("ROLLBACK");
    }
    expect((await c.query(history, [i.invitationId])).rowCount).toBe(0);
  });
});

it("denies cancelled, superseded and expired invitations after a concurrent lock wait", async () => {
  const { invitation: i, recipient: r, source, expiresAt, record } = invitationFixture();
  await withClient(async (blocker) => {
    await blocker.query("BEGIN");
    await registerInstitutionalIdentityInTransaction(blocker, i);
    const {
      rows: [clock],
    } = await blocker.query("SELECT clock_timestamp()+interval '1 second' AS deadline");
    expiresAt.setTime(clock.deadline.getTime());
    expect(await record(blocker, "M1-020", i, source)).toEqual(recorded);
    for (const change of [
      { cancelled: true },
      { intentCurrent: false },
      { accountEligible: false },
      { tenantId: "foreign" },
    ]) {
      const stale: InvitationSource = {
        async lockCurrent(c, op, key) {
          const proof = await source.lockCurrent(c, op, key);
          return proof && { ...proof, ...change };
        },
      };
      expect(await record(blocker, "M1-025", r, stale)).toEqual(denied);
    }
    await withClient(async (reader) => {
      await reader.query("BEGIN");
      const {
        rows: [session],
      } = await reader.query("SELECT pg_backend_pid() AS pid");
      const pending = record(reader, "M1-025", r, source);
      for (;;) {
        const {
          rows: [state],
        } = await blocker.query(
          "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS waiting,clock_timestamp()<$2 AS current",
          [session.pid, expiresAt],
        );
        expect(state.current).toBe(true);
        if (state.waiting) break;
        await blocker.query("SELECT pg_sleep(0.01)");
      }
      await blocker.query("SELECT pg_sleep_until($1)", [expiresAt]);
      await blocker.query("COMMIT");
      expect(await pending).toEqual(denied);
      await reader.query("COMMIT");
    });
    const events = await blocker.query(history, [i.invitationId]);
    expect(events.rows.filter((e) => e.result === "denied")).toHaveLength(5);
    await blocker.query("BEGIN");
    expect(await record(blocker, "M1-021", i, source)).toMatchObject({
      invitation: { status: "expired" },
    });
    await blocker.query("ROLLBACK");
  });
});

it("serializes competing acceptances and preserves a single immutable receipt", async () => {
  const { invitation: i, recipient: r, source, record } = invitationFixture();
  await withClient(async (c) => {
    await c.query("BEGIN");
    await registerInstitutionalIdentityInTransaction(c, i);
    expect(await record(c, "M1-020", i, source)).toEqual(recorded);
    await c.query("COMMIT");
    const accept = () =>
      withClient(async (other) => {
        await other.query("BEGIN");
        const result = await record(other, "M1-025", r, source);
        await other.query("COMMIT");
        return result;
      });
    const attempts = await Promise.all([accept(), accept()]);
    expect(attempts).toEqual(expect.arrayContaining([denied, recorded]));
    expect((await c.query(history, [i.invitationId])).rowCount).toBe(3);
    await expect(
      c.query("DELETE FROM gestoque_stock.institutional_invitation_events WHERE invitation_id=$1", [
        i.invitationId,
      ]),
    ).rejects.toMatchObject({ code: "55000" });
    await c.query("SET ROLE gestoque_app");
    await expect(c.query(history, [i.invitationId])).rejects.toMatchObject({ code: "42501" });
  });
});

describe("Institutional identity PostgreSQL structural integration", () => {
  beforeAll(() => {
    if (connectionString !== disposableUrl) {
      throw new Error("TEST_DATABASE_URL is required for PostgreSQL integration tests");
    }
  });

  it("registers without granting access and audits scoped reads", async () => {
    await withClient(async (client) => {
      await client.query("BEGIN");
      try {
        const context = newContext();
        const created = await registerInstitutionalIdentityInTransaction(client, context);
        expect(created).toMatchObject({
          identityId: context.subjectIdentityId,
          authProvider: "supabase",
          status: "pre_registered",
          originTenantId: context.tenantId,
          origin: "administrative",
          createdByIdentityId: context.actorIdentityId,
        });

        expect(await consultInstitutionalIdentityInTransaction(client, context)).toEqual(created);
        const foreign = { ...context, tenantId: `ci-foreign-${randomUUID()}` };
        expect(await consultInstitutionalIdentityInTransaction(client, foreign)).toBeNull();
        expect(await registerInstitutionalIdentityInTransaction(client, foreign)).toBeNull();

        const memberships = await client.query(
          "SELECT id FROM gestoque_stock.tenant_memberships WHERE identity_id = $1::uuid",
          [context.subjectIdentityId],
        );
        expect(memberships.rows).toEqual([]);

        const events = await client.query(
          `SELECT operation, result, actor_identity_id::text, tenant_id
           FROM gestoque_stock.institutional_identity_events
           WHERE target_identity_id = $1::uuid`,
          [context.subjectIdentityId],
        );
        expect(events.rows).toHaveLength(4);
        expect(events.rows).toEqual(
          expect.arrayContaining([
            {
              operation: "M1-002",
              result: "success",
              actor_identity_id: context.actorIdentityId,
              tenant_id: context.tenantId,
            },
            {
              operation: "M1-001",
              result: "success",
              actor_identity_id: context.actorIdentityId,
              tenant_id: context.tenantId,
            },
            {
              operation: "M1-001",
              result: "denied",
              actor_identity_id: context.actorIdentityId,
              tenant_id: foreign.tenantId,
            },
            {
              operation: "M1-002",
              result: "denied",
              actor_identity_id: context.actorIdentityId,
              tenant_id: foreign.tenantId,
            },
          ]),
        );
      } finally {
        await client.query("ROLLBACK");
      }
    });
  });

  it("refuses registration for a subject with an existing membership", async () => {
    await withClient(async (client) => {
      await client.query("BEGIN");
      try {
        const context = newContext();
        await client.query(
          `INSERT INTO gestoque_stock.tenant_memberships
             (identity_id, tenant_id, status, granted_by_identity_id)
           VALUES ($1::uuid, $2, 'active', $3::uuid)`,
          [context.subjectIdentityId, context.tenantId, context.actorIdentityId],
        );
        expect(await registerInstitutionalIdentityInTransaction(client, context)).toBeNull();
        expect(await consultInstitutionalIdentityInTransaction(client, context)).toBeNull();
      } finally {
        await client.query("ROLLBACK");
      }
    });
  });

  it("prevents duplicate registrations by concurrent transactions", async () => {
    // The unique subject key arbitrates concurrent writes across origin Tenants.
    // Committed test records are retained only in the disposable CI database.
    const context = newContext();
    const foreign = { ...context, tenantId: `ci-foreign-${randomUUID()}` };
    const register = (input: typeof context) =>
      withClient((client) => registerInstitutionalIdentityInTransaction(client, input));
    const results = await Promise.all([register(context), register(foreign)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(results.filter((result) => result === null)).toHaveLength(1);
    await withClient(async (client) => {
      const events = await client.query(
        `SELECT result FROM gestoque_stock.institutional_identity_events
         WHERE operation = 'M1-002' AND target_identity_id = $1::uuid`,
        [context.subjectIdentityId],
      );
      expect(events.rows).toHaveLength(2);
      expect(events.rows).toEqual(
        expect.arrayContaining([{ result: "success" }, { result: "denied" }]),
      );
    });
  });
});

it.each(["suspend", "inactivate"] as const)(
  "isolates %s, rechecks pending contexts and never restores privileges",
  async (action) => {
    const i = newContext(),
      other = "other-" + i.tenantId;
    const admin = auth(i.actorIdentityId);
    await withClient(async (c) => {
      await c.query("BEGIN");
      await registerInstitutionalIdentityInTransaction(c, i);
      const seeded = await c.query(
        `WITH links AS (
 INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
 VALUES ($1,$2,'active',$4),($3,$2,'active',$4),($3,$5,'active',$4) RETURNING *
 ), profiles AS (
 INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
 SELECT id,'administrador_tenant',$4 FROM links RETURNING *
 ), grants AS (
 INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
 SELECT id,'PER-030','E3','S2',$4 FROM profiles RETURNING *
 ) SELECT g.id FROM grants g JOIN profiles p ON p.id=g.membership_profile_id JOIN links m ON m.id=p.membership_id WHERE m.identity_id=$1`,
        [i.actorIdentityId, i.tenantId, i.subjectIdentityId, randomUUID(), other],
      );
      const grantId = seeded.rows[0].id;
      let causeResolved = false;
      let deadline = new Date(0);
      const source: LifecycleSource = {
        async lockDecision(_c, target) {
          return {
            ...target,
            proofId: randomUUID(),
            grantId,
            validFrom: new Date(0),
            validUntil: deadline,
            reason: "fixture",
            principalAdministrator: false,
            causeResolved,
            operation: "PER-030",
            resourceTenantId: i.tenantId,
            profiles: ["administrador_tenant"],
            permissionGranted: true,
            organizationalScope: "E3",
            dataScope: "S2",
            organizationalScopeVerified: true,
            dataScopeVerified: true,
            stateVerified: true,
            authorityVerified: true,
            segregationVerified: true,
            auditReady: true,
            incompatibleIdentityIds: [],
          };
        },
      };
      const resolve = "SELECT id FROM gestoque_stock.establish_authenticated_tenant_context($1,$2)";
      const args = [i.subjectIdentityId, i.tenantId];
      expect(await change(c, i, action, admin)).toEqual(denied);
      expect(await change(c, i, action, admin, source)).toEqual(denied);
      deadline = new Date(Date.now() + 60000);
      expect(await change(c, i, action, auth(i.subjectIdentityId), source)).toEqual(denied);
      await c.query("SAVEPOINT revoked_admin");
      await c.query(
        "UPDATE gestoque_stock.operation_grants SET revoked_at=clock_timestamp() WHERE id=$1",
        [grantId],
      );
      expect(await change(c, i, action, admin, source)).toEqual(denied);
      await c.query("ROLLBACK TO revoked_admin");
      await c.query("COMMIT");
      await c.query("BEGIN");
      expect(await change(c, i, action, admin, source)).toEqual(recorded);
      expect(await consultInstitutionalIdentityInTransaction(c, i)).toMatchObject({
        status: action === "suspend" ? "suspended" : "inactivated",
      });
      await withClient(async (pending) => {
        const pid = (await pending.query("SELECT pg_backend_pid() AS id")).rows[0].id;
        const result = pending.query(resolve, args);
        let blocked = false;
        for (let n = 0; n < 100 && !blocked; n++)
          blocked = (
            await c.query(
              "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS waiting FROM pg_sleep(0.01)",
              [pid],
            )
          ).rows[0].waiting;
        await c.query("COMMIT");
        expect((await result).rowCount).toBe(0);
        expect(blocked).toBe(true);
      });
      await c.query("BEGIN");
      expect((await c.query(resolve, [i.subjectIdentityId, other])).rowCount).toBe(1);
      expect(await change(c, i, "reactivate", admin, source)).toEqual(denied);
      causeResolved = true;
      expect(await change(c, i, "reactivate", admin, source)).toEqual(recorded);
      expect((await c.query(resolve, args)).rowCount).toBe(0);
      expect(
        (
          await c.query(
            `SELECT m.identity_measure,m.status,p.revoked_at IS NOT NULL AS revoked,
 m.sessions_invalidated_at IS NOT NULL AS invalidated FROM gestoque_stock.tenant_memberships m
 JOIN gestoque_stock.membership_profiles p ON p.membership_id=m.id WHERE identity_id=$1 AND tenant_id=$2`,
            args,
          )
        ).rows,
      ).toEqual([
        {
          identity_measure: "revalidation_required",
          status: "inactive",
          revoked: true,
          invalidated: true,
        },
      ]);
      await c.query("ROLLBACK");
      expect(
        (
          await c.query(
            "SELECT action FROM gestoque_stock.identity_lifecycle_events WHERE subject_id=$1 AND result='success'",
            [i.subjectIdentityId],
          )
        ).rows,
      ).toEqual([{ action }]);
    });
  },
);
