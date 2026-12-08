import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";
import { findActiveTenantMembership } from "./tenant-membership-postgres.server";

const connectionString = process.env.TEST_DATABASE_URL;
const disposableUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const appUrl = "postgresql://gestoque_app:ci_app_only_password@127.0.0.1:5432/gestoque_ci";
const databaseEnv = { HYPERDRIVE: { connectionString: appUrl } };
const now = new Date();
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
    if (connectionString !== disposableUrl) {
      throw new Error("TEST_DATABASE_URL is required for PostgreSQL integration tests");
    }

    await execute(
      `INSERT INTO gestoque_stock.tenant_memberships
        (identity_id, tenant_id, status, valid_from, valid_until, granted_by_identity_id)
       VALUES
        ($1::uuid, $2, 'active', $5::timestamptz, NULL, $4::uuid),
        ($1::uuid, $3, 'inactive', NULL, NULL, $4::uuid),
        ($6::uuid, $3, 'active', NULL, NULL, $4::uuid),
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
    if (connectionString !== disposableUrl) return;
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

  it("cannot read memberships without transaction context", async () => {
    const client = new Client({ connectionString: appUrl });
    await client.connect();
    try {
      const result = await client.query("SELECT * FROM gestoque_stock.tenant_memberships");
      expect(result.rows).toEqual([]);
      await expect(client.query("SELECT * FROM gestoque_stock.stock_balances")).rejects.toThrow();
    } finally {
      await client.end();
    }
  });

  it("isolates active Tenants and clears context after commit", async () => {
    const client = new Client({ connectionString: appUrl });
    await client.connect();
    try {
      await client.query("BEGIN READ ONLY");
      await client.query(
        "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
        [identityA, tenantA],
      );
      const scoped = await client.query("SELECT tenant_id FROM gestoque_stock.tenant_memberships");
      expect(scoped.rows).toEqual([{ tenant_id: tenantA }]);
      await client.query("COMMIT");
      const cleared = await client.query("SELECT * FROM gestoque_stock.tenant_memberships");
      expect(cleared.rows).toEqual([]);
      await expect(
        findActiveTenantMembership(databaseEnv, identityB, tenantA, now),
      ).rejects.toThrow("No unique active Tenant membership exists");
      const other = await findActiveTenantMembership(databaseEnv, identityB, tenantB, now);
      expect(other.tenantId).toBe(tenantB);
    } finally {
      await client.end();
    }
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
    await expect(
      findActiveTenantMembership(databaseEnv, randomUUID(), tenantA, now),
    ).rejects.toThrow("No unique active Tenant membership exists");
  });
});
