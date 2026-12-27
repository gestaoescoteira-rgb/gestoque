import { requireOrdinaryUser, type RootIdentity } from "@/domain/access/root-identity";
import {
  authenticateSession,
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

const TENANT = Symbol("tenant-context");

export function matchesAuthenticatedMembership(context: AuthenticatedTenantContext): boolean {
  return (
    context.membership.status === "active" &&
    context.membership.tenantId === context.tenantId &&
    context.membership.identityId === requireOrdinaryUser(context.identity).userId
  );
}

export interface TenantActingContext extends AuthenticatedTenantContext {
  readonly kind: typeof TENANT;
}

// Both Root contexts must be rejected at the ordinary membership boundary.
export type ActingContext =
  | TenantActingContext
  | { readonly kind: "root-tenant"; readonly identity: RootIdentity; readonly tenantId: string }
  | {
      readonly kind: "root-global";
      readonly identity: RootIdentity;
      readonly tenantId?: never;
      readonly membership?: never;
    };

export function requireTenantContext(
  context: ActingContext,
  requestedTenantId: string,
): TenantActingContext {
  if (
    context.kind !== TENANT ||
    context.tenantId !== requestedTenantId ||
    !matchesAuthenticatedMembership(context)
  ) {
    throw new Error("Authenticated Tenant context required");
  }
  return context;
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
): Promise<TenantActingContext> {
  const authenticated = await authenticateSession(env, authorization).catch((error: unknown) => {
    console.warn("GESTOQUE_F1 AUTH-01");
    throw error;
  });
  const identity = requireOrdinaryUser(authenticated.identity);
  const membership = await establishAuditedTenantMembership(
    env,
    identity.userId,
    requestedTenantId,
    authenticated.sessionId,
  );

  const context = Object.freeze<TenantActingContext>({
    kind: TENANT,
    identity,
    membership,
    tenantId: membership.tenantId,
  });
  return requireTenantContext(context, requestedTenantId);
}
