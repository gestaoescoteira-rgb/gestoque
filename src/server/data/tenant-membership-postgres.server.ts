import { withPostgres, type PostgresEnvironment } from "./postgres.server";

export interface TenantMembershipRecord {
  readonly id: string;
  readonly identityId: string;
  readonly tenantId: string;
  readonly status: "active";
  readonly validFrom: string | null;
  readonly validUntil: string | null;
  readonly grantedByIdentityId: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Resolves one currently valid membership for an authenticated identity. It does not grant permissions. */
export async function findActiveTenantMembership(
  env: PostgresEnvironment,
  identityId: string,
  tenantId: string,
  now: Date = new Date(),
): Promise<TenantMembershipRecord> {
  return readMembership(env, identityId, tenantId, now, false);
}

/** Resolves the membership and commits the context audit event before returning it. */
export async function establishAuditedTenantMembership(
  env: PostgresEnvironment,
  identityId: string,
  tenantId: string,
): Promise<TenantMembershipRecord> {
  return readMembership(env, identityId, tenantId, new Date(), true);
}

async function readMembership(
  env: PostgresEnvironment,
  identityId: string,
  tenantId: string,
  now: Date,
  recordContext: boolean,
): Promise<TenantMembershipRecord> {
  if (!UUID_PATTERN.test(identityId) || !tenantId.trim() || !Number.isFinite(now.getTime())) {
    throw new Error("Tenant membership context is invalid");
  }

  let stage = "DB-01";
  try {
    return await withPostgres(env, async (client) => {
      stage = "DB-02";
      await client.query(recordContext ? "BEGIN" : "BEGIN READ ONLY");
      try {
        await client.query(
          "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
          [identityId.toLowerCase(), tenantId],
        );
        stage = "DB-03";
        const result = await client.query<TenantMembershipRecord>(
          `SELECT
             id::text AS "id",
             identity_id::text AS "identityId",
             tenant_id AS "tenantId",
             status AS "status",
             valid_from::text AS "validFrom",
             valid_until::text AS "validUntil",
             granted_by_identity_id::text AS "grantedByIdentityId",
             created_at::text AS "createdAt",
             updated_at::text AS "updatedAt"
           FROM gestoque_stock.tenant_memberships
           WHERE identity_id = $1::uuid
             AND tenant_id = $2
             AND status = 'active'
             AND (valid_from IS NULL OR valid_from <= $3::timestamptz)
             AND (valid_until IS NULL OR valid_until >= $3::timestamptz)
           LIMIT 2`,
          [identityId, tenantId, now.toISOString()],
        );

        const membership = result.rows[0];
        if (result.rows.length !== 1 || !membership) {
          stage = "TENANT-01";
          throw new Error("No unique active Tenant membership exists for this identity");
        }

        if (recordContext) {
          stage = "AUDIT-01";
          await client.query("SELECT gestoque_stock.record_tenant_context_established($1::uuid)", [
            membership.id,
          ]);
        }

        stage = "DB-02";
        await client.query("COMMIT");
        return Object.freeze(membership);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    });
  } catch (error) {
    console.warn("GESTOQUE_F1 " + stage);
    throw error;
  }
}
