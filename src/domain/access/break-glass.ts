// PEN-001, REG-F0-001 18. Pure projection of already verified facts.
// This discriminator excludes wire data. It is not proof of institutional authority.
export const BREAK_GLASS = Symbol("break-glass");

export interface BreakGlassActor {
  readonly kind: typeof BREAK_GLASS;
  readonly realIdentityId: string;
  readonly userId?: never;
}

export interface BreakGlassIntent {
  readonly requestId: string;
  readonly version: number;
  readonly incidentId: string;
  readonly critical: true;
  readonly ordinaryMeansInsufficient: true;
  readonly justification: string;
  readonly evidenceId: string;
  readonly requester: BreakGlassActor;
  readonly executor: BreakGlassActor;
  readonly purpose: "diagnosis" | "containment" | "recovery";
  readonly context: "platform" | "tenant";
  readonly tenantId: string | null;
  readonly operation: string;
  readonly resource: string;
  readonly scope: "E0" | "E1" | "E2" | "E3" | "E4";
  readonly specificE4ApprovalId?: string;
}

type Decision =
  | { readonly action: "first"; readonly role: "owner" | "delegate" }
  | { readonly action: "second"; readonly role: "independent-approver" }
  | { readonly action: "release"; readonly role: "custodian"; readonly endsAt: number }
  | { readonly action: "revoke"; readonly role: "owner" | "security" }
  | { readonly action: "complete"; readonly role: "executor" }
  | { readonly action: "deny"; readonly role: "owner" | "delegate" | "independent-approver" }
  | { readonly action: "review"; readonly role: "reviewer" };

export type BreakGlassFact = Decision & {
  // Same immutable intent instance, including its scope and version.
  readonly intent: BreakGlassIntent;
  readonly actor: BreakGlassActor;
  readonly designationId: string;
  readonly evidenceId: string;
  readonly at: number;
  readonly validUntil: number | null;
};

type State =
  | "REQUESTED"
  | "PARTIALLY_APPROVED"
  | "APPROVED"
  | "ACTIVE"
  | "DENIED"
  | "COMPLETED"
  | "EXPIRED"
  | "REVOKED";

const minute = 60_000;
const present = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0 && value.trim() === value;
const instant = (value: number) => Number.isSafeInteger(value) && value >= 0;

function actorId(actor: BreakGlassActor) {
  if (actor?.kind !== BREAK_GLASS || "userId" in actor || !present(actor.realIdentityId)) {
    throw new Error("Break-Glass actor required");
  }
  return actor.realIdentityId.toLowerCase();
}

/** Invalid histories fail closed. Even ACTIVE is descriptive and grants no access. */
export function projectBreakGlass(
  intent: BreakGlassIntent,
  facts: readonly BreakGlassFact[],
  now: number,
) {
  const requester = actorId(intent.requester);
  const executor = actorId(intent.executor);
  if (
    !Object.isFrozen(intent) ||
    !Object.isFrozen(intent.requester) ||
    !Object.isFrozen(intent.executor) ||
    !instant(now) ||
    !Number.isSafeInteger(intent.version) ||
    intent.version < 1 ||
    ![
      intent.requestId,
      intent.incidentId,
      intent.justification,
      intent.evidenceId,
      intent.operation,
      intent.resource,
    ].every(present) ||
    intent.critical !== true ||
    intent.ordinaryMeansInsufficient !== true ||
    !["diagnosis", "containment", "recovery"].includes(intent.purpose) ||
    !(intent.context === "tenant"
      ? present(intent.tenantId)
      : intent.context === "platform" && intent.tenantId === null) ||
    !["E0", "E1", "E2", "E3", "E4"].includes(intent.scope) ||
    (intent.scope === "E4" && !present(intent.specificE4ApprovalId))
  )
    throw new Error("Invalid Break-Glass intent");

  let state: State = "REQUESTED";
  let first: string | undefined;
  let second: string | undefined;
  let previous = 0;
  let deadline = Infinity;
  let closedAt: number | null = null;
  let reviewedAt: number | null = null;
  const used = new Set<string>();

  for (const fact of facts) {
    const id = actorId(fact.actor);
    const { at, validUntil } = fact;
    if (
      fact.intent !== intent ||
      !instant(at) ||
      at < previous ||
      at > now ||
      !present(fact.designationId) ||
      !present(fact.evidenceId) ||
      used.has(fact.evidenceId) ||
      (validUntil !== null && (!instant(validUntil) || validUntil <= at))
    ) {
      throw new Error("Invalid Break-Glass evidence");
    }
    previous = at;
    used.add(fact.evidenceId);
    if (closedAt === null && at >= deadline) {
      state = "EXPIRED";
      closedAt = deadline;
    }
    if (closedAt !== null) {
      if (
        fact.action !== "review" ||
        fact.role !== "reviewer" ||
        reviewedAt !== null ||
        id === first ||
        id === second ||
        id === executor
      )
        throw new Error("Closed Break-Glass request");
      reviewedAt = at;
      continue;
    }

    const owner = fact.role === "owner";
    const pending = state === "REQUESTED" || state === "PARTIALLY_APPROVED";
    if (pending && (fact.action === "first" || fact.action === "second")) {
      if (id === requester || id === first || id === second)
        throw new Error("Conflicting approver");
      if (fact.action === "first" && !first && (owner || fact.role === "delegate")) first = id;
      else if (
        fact.action === "second" &&
        !second &&
        id !== executor &&
        fact.role === "independent-approver"
      )
        second = id;
      else throw new Error("Invalid approval");
      deadline = Math.min(deadline, validUntil ?? Infinity);
      state = first && second ? "APPROVED" : "PARTIALLY_APPROVED";
    } else if (
      state === "APPROVED" &&
      fact.action === "release" &&
      fact.role === "custodian" &&
      instant(fact.endsAt) &&
      fact.endsAt > at &&
      fact.endsAt - at <= 30 * minute
    ) {
      deadline = Math.min(deadline, fact.endsAt, validUntil ?? Infinity);
      state = "ACTIVE";
    } else if (fact.action === "revoke" && (owner || fact.role === "security")) {
      state = "REVOKED";
      closedAt = at;
    } else if (
      state === "ACTIVE" &&
      fact.action === "complete" &&
      fact.role === "executor" &&
      id === executor
    ) {
      state = "COMPLETED";
      closedAt = at;
    } else if (
      pending &&
      fact.action === "deny" &&
      id !== requester &&
      (owner || fact.role === "delegate" || fact.role === "independent-approver")
    ) {
      state = "DENIED";
      closedAt = at;
    } else throw new Error("Invalid Break-Glass transition");
  }

  if (closedAt === null && now >= deadline) {
    state = "EXPIRED";
    closedAt = deadline;
  }
  const reviewDueAt = closedAt === null ? null : closedAt + 24 * 60 * minute;
  return Object.freeze({
    state,
    closedAt,
    reviewedAt,
    reviewDueAt,
    reviewOverdue: reviewDueAt !== null && (reviewedAt ?? now) > reviewDueAt,
    accessGranted: false as const,
  });
}
