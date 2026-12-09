export interface AuthorityRule {
  readonly mode: "simple" | "dual" | "conditional" | "exceptional";
  readonly minimumApprovals: number;
  readonly requiresCondition: boolean;
}

export interface VerifiedApproval {
  readonly identityId: string;
  readonly operationId: string;
  readonly tenantId: string;
  readonly authorized: boolean;
}

/** Internal evaluation of approvals already verified against trusted records. */
export function evaluateAuthority(
  rule: AuthorityRule | undefined,
  operationId: string,
  tenantId: string,
  approvals: readonly VerifiedApproval[],
  conditionVerified: boolean,
  incompatibleIdentityIds: readonly string[],
  exceptionVerified = false,
): boolean {
  if (
    !rule ||
    !["simple", "dual", "conditional", "exceptional"].includes(rule.mode) ||
    typeof rule.requiresCondition !== "boolean" ||
    !operationId.trim() ||
    !tenantId.trim() ||
    !Number.isSafeInteger(rule.minimumApprovals) ||
    rule.minimumApprovals < 1 ||
    (rule.mode === "dual" && rule.minimumApprovals < 2) ||
    (rule.mode === "exceptional" && !exceptionVerified) ||
    ((rule.mode === "conditional" || rule.requiresCondition) && !conditionVerified)
  ) {
    return false;
  }
  const excluded = new Set(incompatibleIdentityIds.map((id) => id.toLowerCase()));
  const identities = new Set<string>();
  for (const approval of approvals) {
    const id = approval.identityId.toLowerCase();
    if (
      !id.trim() ||
      approval.authorized !== true ||
      approval.operationId !== operationId ||
      approval.tenantId !== tenantId ||
      excluded.has(id) ||
      identities.has(id)
    ) {
      return false;
    }
    identities.add(id);
  }
  return identities.size >= rule.minimumApprovals;
}

/** All applicable requirements must pass; an empty set never grants authority. */
export function evaluateCombinedAuthority(
  rules: readonly AuthorityRule[],
  operationId: string,
  tenantId: string,
  approvals: readonly VerifiedApproval[],
  conditionVerified: boolean,
  incompatibleIdentityIds: readonly string[],
  exceptionVerified = false,
): boolean {
  return (
    rules.length > 0 &&
    rules.every((rule) =>
      evaluateAuthority(
        rule,
        operationId,
        tenantId,
        approvals,
        conditionVerified,
        incompatibleIdentityIds,
        exceptionVerified,
      ),
    )
  );
}
