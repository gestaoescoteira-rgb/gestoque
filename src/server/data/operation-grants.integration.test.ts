import { ORDINARY_USER } from "@/domain/access/root-identity";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "pg";
import {
  hasCurrentOperationGrant,
  hasCurrentOperationGrantInTransaction,
} from "./operation-grants.server";
import { withPostgresTransaction } from "./postgres-transaction.server";
import { findActiveTenantMembership } from "./tenant-membership-postgres.server";
import type { OperationPolicy } from "@/domain/access/operation-policy";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const appUrl = "postgresql://gestoque_app:ci_app_only_password@127.0.0.1:5432/gestoque_ci";
const env = { HYPERDRIVE: { connectionString: appUrl } };
const identity = randomUUID();
const actor = { kind: ORDINARY_USER, userId: identity } as const;
const membershipId = randomUUID();
const profileId = randomUUID();
const grantId = randomUUID();
const tenantId = "grant-ci-" + membershipId;
const policy: OperationPolicy = {
  operation: "CI-ONLY",
  profile: "responsavel_estoque",
  organizationalScope: "E2",
  dataScope: "S1",
};

async function query(sql: string, values: unknown[] = [], url = adminUrl) {
  if (process.env["TEST_DATABASE_URL"] !== adminUrl)
    throw new Error("Disposable database required");
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    return await client.query(sql, values);
  } finally {
    await client.end();
  }
}

describe("Explicit operation grants in PostgreSQL", () => {
  beforeAll(async () => {
    await query(
      "INSERT INTO gestoque_stock.tenant_memberships (id, identity_id, tenant_id, status, granted_by_identity_id) VALUES ($1,$2,$3,'active',$2)",
      [membershipId, identity, tenantId],
    );
    await query(
      "INSERT INTO gestoque_stock.membership_profiles (id,membership_id,profile_code,granted_by_identity_id) VALUES ($1,$2,'responsavel_estoque',$3)",
      [profileId, membershipId, identity],
    );
    await query(
      "INSERT INTO gestoque_stock.operation_grants (id,membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id) VALUES ($1,$2,'CI-ONLY','E2','S1',$3)",
      [grantId, profileId, identity],
    );
  });

  afterAll(async () => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl) return;
    await query("DELETE FROM gestoque_stock.operation_grants WHERE id = $1", [grantId]);
    await query("DELETE FROM gestoque_stock.membership_profiles WHERE id = $1", [profileId]);
    await query("DELETE FROM gestoque_stock.tenant_memberships WHERE id = $1", [membershipId]);
  });

  it("requires an explicit grant matching both independent scopes", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    const context = { identity: actor, membership, tenantId };
    expect(await hasCurrentOperationGrant(env, context, policy)).toBe(true);
    for (const denied of [
      { ...policy, organizationalScope: "E3" },
      { ...policy, dataScope: "S2" },
      { ...policy, operation: "CI-MISSING" },
    ]) {
      expect(await hasCurrentOperationGrant(env, context, denied)).toBe(false);
    }
    expect(await hasCurrentOperationGrant(env, { ...context, tenantId: "other" }, policy)).toBe(
      false,
    );
  });

  it("rejects an exact stored grant outside the M1 matrix and inconsistent membership context", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    const context = { identity: actor, membership, tenantId };
    const invalid = randomUUID();
    await query(
      `INSERT INTO gestoque_stock.operation_grants
      (id,membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
      VALUES ($1,$2,'PER-031','E2','S1',$3)`,
      [invalid, profileId, identity],
    );
    try {
      expect
        .soft(await hasCurrentOperationGrant(env, context, { ...policy, operation: "PER-031" }))
        .toBe(false);
      expect
        .soft(
          await hasCurrentOperationGrant(
            env,
            { ...context, membership: { ...membership, tenantId: "other" } },
            policy,
          ),
        )
        .toBe(false);
    } finally {
      await query("DELETE FROM gestoque_stock.operation_grants WHERE id=$1", [invalid]);
    }
  });

  it("never combines E and S from different grants of the same profile", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    const context = { identity: actor, membership, tenantId };
    const second = randomUUID();
    await query(
      `INSERT INTO gestoque_stock.operation_grants
         (id,membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
       VALUES ($1,$2,'CI-ONLY','E3','S2',$3)`,
      [second, profileId, identity],
    );
    try {
      const check = (organizationalScope: string, dataScope: string) =>
        hasCurrentOperationGrant(env, context, { ...policy, organizationalScope, dataScope });
      expect(await check("E2", "S1")).toBe(true);
      expect(await check("E3", "S2")).toBe(true);
      expect(await check("E2", "S2")).toBe(false);
      expect(await check("E3", "S1")).toBe(false);
    } finally {
      await query("DELETE FROM gestoque_stock.operation_grants WHERE id=$1", [second]);
    }
  });

  it("verifies grants inside the operation transaction and clears context on commit", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    const context = { identity: actor, membership, tenantId };
    await withPostgresTransaction(env, async (client) => {
      expect(await hasCurrentOperationGrantInTransaction(client, context, policy)).toBe(true);
      expect(
        await hasCurrentOperationGrantInTransaction(client, context, {
          ...policy,
          dataScope: "S2",
        }),
      ).toBe(false);
    });
    await withPostgresTransaction(env, async (client) => {
      const result = await client.query("SELECT id FROM gestoque_stock.operation_grants");
      expect(result.rows).toHaveLength(0);
    });
  });

  it.each([
    ["grant expiration", "operation_grants", "valid_until", grantId],
    ["membership expiration", "tenant_memberships", "valid_until", membershipId],
    ["profile revocation", "membership_profiles", "revoked_at", profileId],
  ] as const)("rechecks %s committed after the first read", async (_, table, field, id) => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    const context = { identity: actor, membership, tenantId };
    try {
      await withPostgresTransaction(env, async (client) => {
        expect(await hasCurrentOperationGrantInTransaction(client, context, policy)).toBe(true);
        const changed = await query(
          `UPDATE gestoque_stock.${table} SET ${field}=clock_timestamp() WHERE id=$1`,
          [id],
        );
        expect(changed.rowCount).toBe(1);
        expect(await hasCurrentOperationGrantInTransaction(client, context, policy)).toBe(false);
      });
    } finally {
      await query(`UPDATE gestoque_stock.${table} SET ${field}=NULL WHERE id=$1`, [id]);
    }
  });

  it("does not reuse a snapshot taken before a grant was revoked", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    const context = { identity: actor, membership, tenantId };
    try {
      await withPostgresTransaction(env, async (client) => {
        await client.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
        await client.query("SELECT 1");
        await query(
          "UPDATE gestoque_stock.operation_grants SET revoked_at=clock_timestamp() WHERE id=$1",
          [grantId],
        );
        expect(await hasCurrentOperationGrantInTransaction(client, context, policy)).toBe(false);
      });
    } finally {
      await query("UPDATE gestoque_stock.operation_grants SET revoked_at=NULL WHERE id=$1", [
        grantId,
      ]);
    }
  });

  it("blocks application writes and direct authority evidence access", async () => {
    await expect(
      query("UPDATE gestoque_stock.operation_grants SET revoked_at = now()", [], appUrl),
    ).rejects.toThrow();
    await expect(
      query(
        "SELECT * FROM gestoque_stock.read_authority_evidence($1,$2)",
        ["CI-ONLY", grantId],
        appUrl,
      ),
    ).rejects.toThrow();
  });

  it("denies a revoked grant", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    await query("UPDATE gestoque_stock.operation_grants SET revoked_at = now() WHERE id = $1", [
      grantId,
    ]);
    expect(
      await hasCurrentOperationGrant(env, { identity: actor, membership, tenantId }, policy),
    ).toBe(false);
  });
});
