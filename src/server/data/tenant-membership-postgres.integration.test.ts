import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";
import { findActiveTenantMembership } from "./tenant-membership-postgres.server";

const connectionString = process.env.TEST_DATABASE_URL;
const databaseEnv = {
  HYPERDRIVE: { connectionString: connectionString ?? "" },
};
const now = new Date("2026-12-07T12:00:00.000Z");
const identityA = randomUUID();
const identityB = randomUUID();
const identityExpired = randomUUID();
const grantor = randomUUID();
const tenantA = `ci-tenant-a-${randomUUID()}`;
const tenantB = `ci-tenant-b-${randomUUID()}`;

async function execute(sql: string, values: unknown[] = []) {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    return await client.query(sql, values);
  } finally {
    await client.end();
  }
}

describe("Tenant membership PostgreSQL integration", () => {
  beforeAll(async () => {
    if (!connectionString) {
      throw new Error("TEST_DATABASE_URL is required for PostgreSQL integration tests");
    }

    await execute(
      `INSERT INTO gestoque_stock.tenant_memberships
        (identity_id, tenant_id, status, valid_from, valid_until, granted_by_identity_id)
       VALUES
        ($1::uuid, $2, 'active', $5::timestamptz, NULL, $4::uuid),
        ($1::uuid, $3, 'inactive', NULL, NULL, $4::uuid),
        ($6::uuid, $2, 'active', NULL, NULL, $4::uuid),
        ($7::uuid, $2, 'active', NULL, $8::timestamptz, $4::uuid)`,
      [
        identityA,
        tenantA,
        tenantB,
        grantor,
        new Date(now.getTime() - 60_000).toISOString(),
        identityB,
        identityExpired,
        new Date(now.getTime() - 60_000).toISOString(),
      ],
    );
  });

  afterAll(async () => {
    if (!connectionString) return;
    await execute(
      "DELETE FROM gestoque_stock.tenant_memberships WHERE identity_id = ANY($1::uuid[])",
      [[identityA, identityB, identityExpired]],
    );
  });

  it("returns an active and currently valid membership from PostgreSQL", async () => {
    const result = await findActiveTenantMembership(databaseEnv, identityA, tenantA, now);
    expect(result.identityId).toBe(identityA);
    expect(result.tenantId).toBe(tenantA);
    expect(result.status).toBe("active");
  });

  it("rejects an inactive membership", async () => {
    await expect(findActiveTenantMembership(databaseEnv, identityA, tenantB, now)).rejects.toThrow(
      "No unique active Tenant membership exists",
    );
  });

  it("rejects an expired membership", async () => {
    await expect(
      findActiveTenantMembership(databaseEnv, identityExpired, tenantA, now),
    ).rejects.toThrow("No unique active Tenant membership exists");
  });

  it("does not allow an identity to use another identity's Tenant membership", async () => {
    await expect(findActiveTenantMembership(databaseEnv, identityB, tenantB, now)).rejects.toThrow(
      "No unique active Tenant membership exists",
    );
  });
});
