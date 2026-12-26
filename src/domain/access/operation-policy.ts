import type { OrdinaryProfile } from "./ordinary-profiles";

export interface OperationPolicy {
  readonly operation: string;
  readonly profile: OrdinaryProfile;
  readonly organizationalScope: string;
  readonly dataScope: string;
}

/** Restrict the M1 grants shared by the identity and membership flows.
 * This guard never proves that a grant exists or authorizes an operation. */
export function matchesAdministrativeScope(policy: OperationPolicy): boolean {
  if (policy.operation !== "PER-030" && policy.operation !== "PER-031") return true;
  return (
    policy.profile === "administrador_tenant" &&
    policy.organizationalScope === "E3" &&
    policy.dataScope === "S2"
  );
}

export interface VerifiedOperationEvidence {
  readonly operation: string;
  readonly actorIdentityId: string;
  readonly tenantId: string;
  readonly resourceTenantId: string;
  readonly profiles: readonly OrdinaryProfile[];
  readonly permissionGranted: boolean;
  readonly organizationalScope: string;
  readonly dataScope: string;
  readonly organizationalScopeVerified: boolean;
  readonly dataScopeVerified: boolean;
  readonly stateVerified: boolean;
  readonly authorityVerified: boolean;
  readonly segregationVerified: boolean;
  readonly auditReady: boolean;
  readonly incompatibleIdentityIds: readonly string[];
}

/**
 * Pure internal policy evaluation, not an authorization endpoint.
 * Evidence must originate from trusted server-side checks.
 * No production policies or grants are activated by this evaluator.
 */
export function evaluateOperationPolicy(
  policy: OperationPolicy | undefined,
  evidence: VerifiedOperationEvidence,
): boolean {
  return (
    policy !== undefined &&
    matchesAdministrativeScope(policy) &&
    policy.operation === evidence.operation &&
    evidence.actorIdentityId.trim() !== "" &&
    evidence.tenantId.trim() !== "" &&
    evidence.tenantId === evidence.resourceTenantId &&
    evidence.profiles.includes(policy.profile) &&
    evidence.permissionGranted === true &&
    evidence.organizationalScope === policy.organizationalScope &&
    evidence.dataScope === policy.dataScope &&
    evidence.organizationalScopeVerified === true &&
    evidence.dataScopeVerified === true &&
    evidence.stateVerified === true &&
    evidence.authorityVerified === true &&
    evidence.segregationVerified === true &&
    evidence.auditReady === true &&
    !evidence.incompatibleIdentityIds.some(
      (id) => id.toLowerCase() === evidence.actorIdentityId.toLowerCase(),
    )
  );
}
