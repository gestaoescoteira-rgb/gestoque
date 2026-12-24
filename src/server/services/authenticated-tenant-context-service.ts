import { requireOrdinaryUser } from "@/domain/access/root-identity";
import {
  authenticateSupabase,
  type AuthenticatedIdentity,
  type SupabaseAuthEnvironment,
} from "../data/supabase-auth.server";
import {
  establishAuditedTenantMembership,
  type TenantMembershipRecord,
} from "../data/tenant-membership-postgres.server";
import type { PostgresEnvironment } from "../data/postgres.server";

export interface AuthenticatedTenantContext {
  readonly identity: AuthenticatedIdentity;
  readonly membership: TenantMembershipRecord;
  readonly tenantId: string;
}

/**
 * Establishes identity and Tenant membership from trusted server-side checks.
 * This confirms membership only; profiles, permissions and operation-specific
 * authorization remain outside this service.
 */
export async function resolveAuthenticatedTenantContext(
  env: SupabaseAuthEnvironment & PostgresEnvironment,
  authorization: string | null,
  requestedTenantId: string,
): Promise<AuthenticatedTenantContext> {
  const authenticated = await authenticateSupabase(env, authorization).catch((error: unknown) => {
    console.warn("GESTOQUE_F1 AUTH-01");
    throw error;
  });
  const identity = requireOrdinaryUser(authenticated);
  const membership = await establishAuditedTenantMembership(
    env,
    identity.userId,
    requestedTenantId,
  );

  return Object.freeze({
    identity,
    membership,
    tenantId: membership.tenantId,
  });
}
