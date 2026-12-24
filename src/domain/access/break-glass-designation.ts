/** DEL-01..03. These are claims to compare against an independent original.
 * No field in the local index establishes the authenticity of an instrument. */
export interface DesignationAct {
  readonly id: string;
  readonly instrumentId: string;
  readonly kind: "association" | "mandate" | "designation";
  readonly actorId: string;
  readonly issuerId: string;
  readonly associationId: string | null;
  readonly mandateId: string | null;
  readonly intentEvidenceId: string | null;
  readonly capacity:
    | "owner"
    | "delegate"
    | "independent-approver"
    | "security"
    | "reviewer"
    | "executor"
    | "custodian"
    | null;
  readonly power: "designate" | "revoke" | null;
  readonly issuedAt: number;
  readonly validFrom: number;
  readonly validUntil: number | null;
}

export function sameInstrument(indexed: DesignationAct, original: DesignationAct | null) {
  return (
    original !== null &&
    indexed.id === original.id &&
    indexed.instrumentId === original.instrumentId &&
    indexed.actorId === original.actorId &&
    indexed.issuerId === original.issuerId &&
    indexed.kind === original.kind &&
    indexed.associationId === original.associationId &&
    indexed.mandateId === original.mandateId &&
    indexed.intentEvidenceId === original.intentEvidenceId &&
    indexed.capacity === original.capacity &&
    indexed.power === original.power &&
    indexed.issuedAt === original.issuedAt &&
    indexed.validFrom === original.validFrom &&
    indexed.validUntil === original.validUntil
  );
}

/** The owner association is the origin, never an approval by itself. */
export function designationWindow(
  chain: readonly DesignationAct[],
  expected: { id: string; actorId: string; role: string; intentEvidenceId: string; at: number },
) {
  const [owner] = chain;
  const designation = chain.at(-1);
  if (
    !owner ||
    owner.kind !== "association" ||
    !designation ||
    designation.kind !== "designation" ||
    designation.associationId !== owner.id ||
    designation.id !== expected.id ||
    designation.actorId !== expected.actorId ||
    designation.capacity !== expected.role ||
    designation.intentEvidenceId !== expected.intentEvidenceId ||
    (expected.role === "owner" && designation.actorId !== owner.actorId)
  )
    return null;

  if (designation.mandateId === null) {
    if (chain.length !== 2 || designation.issuerId !== owner.actorId) return null;
  } else {
    const mandate = chain[1];
    if (
      chain.length !== 3 ||
      !mandate ||
      mandate.kind !== "mandate" ||
      mandate.id !== designation.mandateId ||
      mandate.associationId !== owner.id ||
      mandate.issuerId !== owner.actorId ||
      mandate.actorId !== designation.issuerId ||
      mandate.power !== "designate" ||
      mandate.capacity !== designation.capacity ||
      mandate.intentEvidenceId !== designation.intentEvidenceId
    )
      return null;
  }

  let validFrom = 0;
  let end = Infinity;
  for (const act of chain) {
    if (
      !Number.isSafeInteger(act.issuedAt) ||
      !Number.isSafeInteger(act.validFrom) ||
      act.issuedAt < validFrom ||
      act.issuedAt >= end ||
      act.validFrom < act.issuedAt ||
      (act.validUntil !== null && !Number.isSafeInteger(act.validUntil))
    )
      return null;
    validFrom = Math.max(validFrom, act.validFrom);
    end = Math.min(end, act.validUntil ?? Infinity);
  }
  if (expected.at < validFrom || expected.at >= end) return null;
  return { validFrom, validUntil: end === Infinity ? null : end };
}
