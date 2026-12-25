import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";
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
