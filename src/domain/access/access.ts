import type { TenantId } from "@/domain/tenant/tenant";

export interface UserIdentity {
  readonly id: string;
  readonly displayName: string;
  readonly status: "active" | "inactive";
}

/**
 * A fictional relationship between one identity and one Tenant.
 * This shape intentionally excludes profiles, permissions, scopes, grant
 * workflows, credentials, and session data that have not been technically approved.
 */
export interface TenantMembership {
  readonly id: string;
  readonly userId: string;
  readonly tenantId: TenantId;
  readonly status: "active" | "inactive";
  readonly validFrom: string | null;
  readonly validUntil: string | null;
}

/**
 * A server-created development simulation only. It is not an authenticated
 * identity, session, authorization decision, or production operational context.
 */
export interface SimulatedTenantContext {
  readonly kind: "simulated";
  readonly identityId: string;
  readonly membershipId: string;
  readonly tenantId: TenantId;
  readonly resolvedAt: string;
}

export function resolveSimulatedTenantContext(
  identity: UserIdentity,
  requestedTenantId: TenantId,
  memberships: readonly TenantMembership[],
  now: Date = new Date(),
): SimulatedTenantContext {
  if (identity.status !== "active") {
    throw new Error("The simulated identity is not active.");
  }

  const matchingMemberships = memberships.filter(
    (membership) =>
      membership.userId === identity.id && membership.tenantId === requestedTenantId,
  );

  const validMemberships = matchingMemberships.filter((membership) => {
    if (membership.status !== "active") {
      return false;
    }

    return isWithinValidity(membership.validFrom, membership.validUntil, now);
  });

  if (validMemberships.length === 0) {
    throw new Error("No valid simulated membership exists for this identity and Tenant.");
  }

  if (validMemberships.length > 1) {
    throw new Error("The simulated identity and Tenant membership is ambiguous.");
  }

  const membership = validMemberships[0];

  if (!membership) {
    throw new Error("No valid simulated membership exists for this identity and Tenant.");
  }

  return Object.freeze({
    kind: "simulated",
    identityId: identity.id,
    membershipId: membership.id,
    tenantId: requestedTenantId,
    resolvedAt: now.toISOString(),
  });
}

function isWithinValidity(
  validFrom: string | null,
  validUntil: string | null,
  now: Date,
): boolean {
  const nowTime = now.getTime();

  if (!Number.isFinite(nowTime)) {
    return false;
  }

  if (validFrom !== null) {
    const startTime = Date.parse(validFrom);
    if (!Number.isFinite(startTime) || nowTime < startTime) {
      return false;
    }
  }

  if (validUntil !== null) {
    const endTime = Date.parse(validUntil);
    if (!Number.isFinite(endTime) || nowTime > endTime) {
      return false;
    }
  }

  return true;
}
