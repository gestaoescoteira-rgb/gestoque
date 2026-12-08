import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { withPostgres, type PostgresEnvironment } from "./postgres.server";

/** Reads explicit grants only; does not authorize resource access or mutation. */
export async function hasCurrentOperationGrant(
  env: PostgresEnvironment,
  context: AuthenticatedTenantContext,
  policy: OperationPolicy,
): Promise<boolean> {
  return withPostgres(env, async (client) => {
    await client.query("BEGIN READ ONLY");
    try {
      await client.query(
        "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
        [context.identity.userId.toLowerCase(), context.tenantId],
      );
      const result = await client.query<{ granted: boolean }>(
        `SELECT EXISTS (
          SELECT 1 FROM gestoque_stock.operation_grants g
          JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
          JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
          WHERE m.id = $1::uuid AND m.identity_id = $2::uuid AND m.tenant_id = $3
            AND p.profile_code = $4 AND g.operation_code = $5
            AND g.organizational_scope = $6 AND g.data_scope = $7
        ) AS granted`,
        [
          context.membership.id,
          context.identity.userId,
          context.tenantId,
          policy.profile,
          policy.operation,
          policy.organizationalScope,
          policy.dataScope,
        ],
      );
      await client.query("COMMIT");
      return result.rows[0]?.granted === true;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}
