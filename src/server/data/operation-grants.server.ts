import type { Client } from "pg";
import { matchesAdministrativeScope, type OperationPolicy } from "@/domain/access/operation-policy";
import {
  matchesAuthenticatedMembership,
  type AuthenticatedTenantContext,
} from "../services/authenticated-tenant-context-service";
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
      const granted = await hasCurrentOperationGrantInTransaction(client, context, policy);
      await client.query("COMMIT");
      return granted;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}

/** Internal check on the same connection as the protected operation. */
export async function hasCurrentOperationGrantInTransaction(
  client: Client,
  context: AuthenticatedTenantContext,
  policy: OperationPolicy,
): Promise<boolean> {
  if (!matchesAuthenticatedMembership(context) || !matchesAdministrativeScope(policy)) return false;
  await setOperationGrantContext(client, context);
  // Fixed snapshots can conceal committed revocations. Require a fresh statement
  // snapshot and check expiry against the database clock, not BEGIN.
  const result = await client.query<{ granted: boolean }>(
    `SELECT EXISTS (
      SELECT 1 FROM gestoque_stock.operation_grants g
      JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
      JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
      WHERE m.id = $1::uuid AND m.identity_id = $2::uuid AND m.tenant_id = $3
        AND current_setting('transaction_isolation') IN ('read committed', 'read uncommitted')
        AND m.status = 'active'
        AND (m.valid_from IS NULL OR m.valid_from <= now())
        AND (m.valid_until IS NULL OR m.valid_until >= clock_timestamp())
        AND p.revoked_at IS NULL AND p.created_at <= now()
        AND g.revoked_at IS NULL AND g.valid_from <= now()
        AND (g.valid_until IS NULL OR g.valid_until >= clock_timestamp())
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
  return result.rows[0]?.granted === true;
}

/** Establishes the transaction-local identity and tenant for grant and evidence reads. */
export async function setOperationGrantContext(
  client: Client,
  context: AuthenticatedTenantContext,
): Promise<void> {
  await client.query(
    "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
    [context.identity.userId.toLowerCase(), context.tenantId],
  );
}
