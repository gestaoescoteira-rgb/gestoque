import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";
import { findActiveTenantMembership } from "./tenant-membership-postgres.server";

const connectionString = process.env["TEST_DATABASE_URL"];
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

  it("hides expired memberships from direct application reads inside an open transaction", async () => {
    const client = new Client({ connectionString: appUrl });
    await client.connect();
    const tenant = randomUUID();
    try {
      await client.query("BEGIN READ ONLY");
      await client.query(
        "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
        [identityA, tenant],
      );
      await execute(
        `INSERT INTO gestoque_stock.tenant_memberships
         (identity_id, tenant_id, status, granted_by_identity_id)
         VALUES ($1, $2, 'active', $3)`,
        [identityA, tenant, grantor],
      );
      const read = () => client.query("SELECT id FROM gestoque_stock.tenant_memberships");
      expect((await read()).rowCount).toBe(1);
      // Another connection ends the validity window after this transaction began.
      await execute(
        "UPDATE gestoque_stock.tenant_memberships SET valid_until = clock_timestamp() WHERE tenant_id = $1",
        [tenant],
      );
      expect((await read()).rowCount).toBe(0);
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

  it("restricts explicit filters and clears both context keys on rollback before connection reuse", async () => {
    const client = new Client({ connectionString: appUrl });
    await client.connect();
    try {
      const read = async () =>
        (
          await client.query(
            `SELECT identity_id, tenant_id FROM gestoque_stock.tenant_memberships
           WHERE tenant_id IN ($1, $2) AND identity_id IN ($3, $4)`,
            [tenantA, tenantB, identityA, identityB],
          )
        ).rows;
      await client.query("BEGIN READ ONLY");
      await client.query("SELECT set_config('gestoque.identity_id', $1, true)", [identityA]);
      expect(await read()).toEqual([]);
      await client.query("SELECT set_config('gestoque.tenant_id', $1, true)", [tenantA]);
      expect(await read()).toEqual([{ identity_id: identityA, tenant_id: tenantA }]);
      await client.query("ROLLBACK");
      const cleared = await client.query(
        `SELECT nullif(current_setting('gestoque.identity_id', true), '') AS identity_id,
                nullif(current_setting('gestoque.tenant_id', true), '') AS tenant_id`,
      );
      expect(cleared.rows).toEqual([{ identity_id: null, tenant_id: null }]);
      expect(await read()).toEqual([]);
      await client.query("BEGIN READ ONLY");
      await client.query("SELECT set_config('gestoque.tenant_id', $1, true)", [tenantA]);
      expect(await read()).toEqual([]);
      await client.query("SELECT set_config('gestoque.identity_id', $1, true)", [identityB]);
      expect(await read()).toEqual([]);
      await client.query("SELECT set_config('gestoque.tenant_id', $1, true)", [tenantB]);
      expect(await read()).toEqual([{ identity_id: identityB, tenant_id: tenantB }]);
      await client.query("COMMIT");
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

  it("rejects a membership that expires while the read waits for PostgreSQL", async () => {
    const blocker = new Client({ connectionString });
    await blocker.connect();
    const tenant = randomUUID();
    try {
      await blocker.query("BEGIN");
      await blocker.query("LOCK TABLE gestoque_stock.tenant_memberships IN ACCESS EXCLUSIVE MODE");
      await blocker.query(
        `INSERT INTO gestoque_stock.tenant_memberships
         (identity_id,tenant_id,status,valid_until,granted_by_identity_id)
         VALUES ($1,$2,'active',clock_timestamp()+interval '1 second',$3)`,
        [identityA, tenant, grantor],
      );
      const pending = findActiveTenantMembership(databaseEnv, identityA, tenant).then(
        () => "accepted",
        (error: Error) => error.message,
      );
      let waiting = false;
      while (!waiting) {
        const {
          rows: [state],
        } = await blocker.query(
          `SELECT valid_until > clock_timestamp() AS current,
             EXISTS(SELECT FROM pg_locks WHERE relation='gestoque_stock.tenant_memberships'::regclass
               AND mode='AccessShareLock' AND NOT granted AND pg_backend_pid()=ANY(pg_blocking_pids(pid))) AS waiting
           FROM gestoque_stock.tenant_memberships WHERE tenant_id=$1`,
          [tenant],
        );
        expect(state.current).toBe(true);
        waiting = state.waiting;
        if (!waiting) await blocker.query("SELECT pg_sleep(0.01)");
      }
      await blocker.query(
        "SELECT pg_sleep_until(valid_until + interval '10 milliseconds') FROM gestoque_stock.tenant_memberships WHERE tenant_id=$1",
        [tenant],
      );
      await blocker.query("COMMIT");
      expect(await pending).toBe("No unique active Tenant membership exists for this identity");
    } finally {
      await blocker.end();
    }
  });

  it("does not allow an identity to use another identity's Tenant membership", async () => {
    await expect(
      findActiveTenantMembership(databaseEnv, randomUUID(), tenantA, now),
    ).rejects.toThrow("No unique active Tenant membership exists");
  });
});
