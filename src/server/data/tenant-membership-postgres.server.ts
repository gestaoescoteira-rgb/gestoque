import { withPostgresTransaction } from "./postgres-transaction.server";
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

function validMembershipKey(identityId: string, tenantId: string): boolean {
  // UTF-8 encoding replaces lone surrogates with U+FFFD, potentially selecting
  // another key. Unicode mode preserves well-formed pairs as one code point.
  return (
    UUID_PATTERN.test(identityId) && tenantId.trim() !== "" && !/\p{Surrogate}/u.test(tenantId)
  );
}

const membershipColumns = `id::text AS "id",
  identity_id::text AS "identityId",
  tenant_id AS "tenantId",
  status AS "status",
  valid_from::text AS "validFrom",
  valid_until::text AS "validUntil",
  granted_by_identity_id::text AS "grantedByIdentityId",
  created_at::text AS "createdAt",
  updated_at::text AS "updatedAt"`;

/** Resolves one currently valid membership for an authenticated identity. It does not grant permissions. */
export async function findActiveTenantMembership(
  env: PostgresEnvironment,
  identityId: string,
  tenantId: string,
  now: Date = new Date(),
): Promise<TenantMembershipRecord> {
  if (!validMembershipKey(identityId, tenantId) || !Number.isFinite(now.getTime())) {
    throw new Error("Tenant membership context is invalid");
  }

  let stage = "DB-01";
  try {
    return await withPostgres(env, async (client) => {
      stage = "DB-02";
      await client.query("BEGIN READ ONLY");
      try {
        await client.query(
          "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
          [identityId.toLowerCase(), tenantId],
        );
        stage = "DB-03";
        const result = await client.query<TenantMembershipRecord>(
          `SELECT
            ${membershipColumns}
           FROM gestoque_stock.tenant_memberships
           WHERE identity_id = $1::uuid
             AND tenant_id = $2
             AND status = 'active'
             AND (valid_from IS NULL OR valid_from <= $3::timestamptz)
             -- Both the supplied reference and transaction time can predate a lock wait.
             AND (valid_until IS NULL OR valid_until >= GREATEST($3::timestamptz, clock_timestamp()))
           LIMIT 2`,
          [identityId, tenantId, now.toISOString()],
        );

        if (result.rows.length !== 1) {
          stage = "TENANT-01";
          throw new Error("No unique active Tenant membership exists for this identity");
        }

        stage = "DB-02";
        await client.query("COMMIT");
        return Object.freeze(result.rows[0]!);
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

/** Records context using the dedicated backend credential after authentication. */
export async function establishAuditedTenantMembership(
  env: PostgresEnvironment,
  identityId: string,
  tenantId: string,
  sessionId?: string,
): Promise<TenantMembershipRecord> {
  if (!validMembershipKey(identityId, tenantId)) {
    throw new Error("Tenant membership context is invalid");
  }
  const auditConnection = env.AUDIT_HYPERDRIVE;
  if (!auditConnection?.connectionString) {
    throw new Error("PostgreSQL audit binding unavailable");
  }
  const decision = await withPostgresTransaction(
    { HYPERDRIVE: auditConnection },
    async (client) => {
      const result = await client.query<TenantMembershipRecord>(
        `SELECT ${membershipColumns}
       FROM gestoque_stock.establish_authenticated_tenant_context($1::uuid, $2${sessionId ? ", $3::uuid" : ""})`,
        sessionId ? [identityId, tenantId, sessionId] : [identityId, tenantId],
      );
      // Commit the denial event before propagating the rejection to HTTP.
      if (result.rows.length === 0) return null;
      const membership = result.rows[0];
      if (result.rows.length !== 1 || !membership) {
        throw new Error("No unique active Tenant membership exists for this identity");
      }
      return Object.freeze(membership);
    },
  );
  if (!decision) {
    throw new Error("No unique active Tenant membership exists for this identity");
  }
  return decision;
}
