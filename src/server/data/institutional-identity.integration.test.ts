import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";
import {
  recordInvitationInTransaction as record,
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
function invitationFixture() {
  const invitation = { ...newContext(), invitationId: randomUUID(), intentId: randomUUID() };
  const recipient = { ...invitation, actorIdentityId: invitation.subjectIdentityId };
  const expiresAt = new Date(Date.now() + 60000);
  const proofUntil = new Date(expiresAt);
  const source: InvitationSource = {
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
      return operation === "M1-020"
        ? { ...proof, operation, role: "AT", organization: "E3", data: "S2" }
        : { ...proof, operation, role: "recipient", organization: "E0", data: "S0" };
    },
  };
  return { invitation, recipient, source, proofUntil, expiresAt };
}

const recorded = { recorded: true, accessGranted: false };
const denied = { recorded: false, accessGranted: false };
const history =
  "SELECT operation,result,access_granted FROM gestoque_stock.institutional_invitation_events WHERE invitation_id=$1";

it("binds invitations to the verified subject, origin, intent and deadline without activation", async () => {
  const { invitation: i, recipient: r, source, expiresAt, proofUntil } = invitationFixture();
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
  const { invitation: i, recipient: r, source, expiresAt } = invitationFixture();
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
  });
});

it("serializes competing acceptances and preserves a single immutable receipt", async () => {
  const { invitation: i, recipient: r, source } = invitationFixture();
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
