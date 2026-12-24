import type { Client } from "pg";
import {
  BREAK_GLASS,
  projectBreakGlass,
  type BreakGlassFact,
  type BreakGlassIntent,
} from "@/domain/access/break-glass";

type Approval = Extract<BreakGlassFact, { action: "first" | "second" }>;

export interface ApprovalPair {
  readonly intent: BreakGlassIntent;
  readonly firstEvidenceId: string;
  readonly secondEvidenceId: string;
}

interface Proof {
  readonly designationId: string;
  readonly actorId: string;
  readonly role: Approval["role"];
  readonly intentEvidenceId: string;
  readonly approvalId: string;
  readonly validFrom: number;
  readonly validUntil: number | null;
  readonly revokedAt: number | null;
}

/** Trusted server repository only. Lock the institutional designation and
 * its applicability to this decision through transaction end. Neither
 * request data nor designation_refs can supply it. */
export interface BreakGlassDesignationSource {
  lockProof(client: Client, approval: Approval): Promise<Proof | null>;
}

const denied = Object.freeze({ dualApprovalVerified: false, accessGranted: false });
const verified = Object.freeze({ dualApprovalVerified: true, accessGranted: false });

function matches(proof: Proof | null, approval: Approval, now: number) {
  return (
    proof !== null &&
    proof.designationId === approval.designationId &&
    proof.actorId === approval.actor.realIdentityId &&
    proof.role === approval.role &&
    proof.intentEvidenceId === approval.intent.evidenceId &&
    proof.approvalId === approval.evidenceId &&
    proof.revokedAt === null &&
    Number.isSafeInteger(proof.validFrom) &&
    proof.validFrom <= approval.at &&
    (proof.validUntil === null ||
      (Number.isSafeInteger(proof.validUntil) && now < proof.validUntil))
  );
}

/** Read-only assessment in the caller's READ COMMITTED transaction.
 * Database errors propagate to abort the transaction. Never issues access. */
export async function evaluateBreakGlassApprovalsInTransaction(
  client: Client,
  pair: ApprovalPair,
  source?: BreakGlassDesignationSource,
) {
  return verifyApprovalPrefix(client, pair, source, null);
}

/** Recheck the two original decisions underneath one exact, still active
 * release. This verifies only the approval prefix, never execution rights. */
export async function recheckReleasedApprovals(
  client: Client,
  pair: ApprovalPair,
  source: BreakGlassDesignationSource,
  releaseId: string,
) {
  if (!releaseId) return denied;
  return verifyApprovalPrefix(client, pair, source, releaseId);
}

async function verifyApprovalPrefix(
  client: Client,
  { intent, firstEvidenceId, secondEvidenceId }: ApprovalPair,
  source: BreakGlassDesignationSource | undefined,
  releaseId: string | null,
) {
  // Bind the same immutable input across all asynchronous reads.
  if (
    !source ||
    firstEvidenceId === secondEvidenceId ||
    !Object.isFrozen(intent) ||
    !Object.isFrozen(intent.requester) ||
    !Object.isFrozen(intent.executor) ||
    intent.requester.kind !== BREAK_GLASS ||
    intent.executor.kind !== BREAK_GLASS
  )
    return denied;

  // Immutable rows: match every field of the caller's intended operation.
  // No per-Tenant join on nullable keys: the request UUID fixes the context.
  const { rows } = await client.query<{
    action: Approval["action"];
    role: Approval["role"];
    actorId: string;
    designationId: string;
    evidenceId: string;
    at: string;
    validUntil: string | null;
    xid: string;
    seq: string;
  }>(
    `
    SELECT e.action, e.capacity AS role, e.actor_id AS "actorId",
           e.designation_id AS "designationId", e.evidence_id AS "evidenceId",
           floor(extract(epoch FROM e.recorded_at)*1000)::bigint AS at,
           ceil(extract(epoch FROM e.valid_until)*1000)::bigint AS "validUntil",
           pg_current_xact_id()::text AS xid, e.seq
      FROM gestoque_stock.break_glass_requests r
      JOIN gestoque_stock.break_glass_intents i ON i.request_id=r.id
      JOIN gestoque_stock.break_glass_events e USING (request_id,version)
     WHERE r.id=$1 AND i.version=$2 AND i.evidence_id=$3 AND r.incident_id=$4
       AND r.requester_id=$5 AND i.executor_id=$6 AND r.context_kind=$7
       AND r.tenant_id IS NOT DISTINCT FROM $8 AND i.purpose=$9
       AND i.operation_code=$10 AND i.resource_id=$11 AND i.scope_code=$12
       AND i.e4_approval_id IS NOT DISTINCT FROM $13::uuid AND i.justification=$14
       AND i.critical AND i.ordinary_means_insufficient
       AND ((e.action='first' AND e.evidence_id=$15) OR (e.action='second' AND e.evidence_id=$16))
       AND NOT EXISTS (
         SELECT FROM gestoque_stock.break_glass_events h WHERE h.request_id=r.id
           AND (h.version > i.version OR (h.version=i.version AND h.action NOT IN ('request','first','second')
             AND NOT (h.action='release' AND h.evidence_id IS NOT DISTINCT FROM $17::uuid))))
       AND current_setting('transaction_isolation')='read committed'
     ORDER BY e.seq`,
    [
      intent.requestId,
      intent.version,
      intent.evidenceId,
      intent.incidentId,
      intent.requester.realIdentityId,
      intent.executor.realIdentityId,
      intent.context,
      intent.tenantId,
      intent.purpose,
      intent.operation,
      intent.resource,
      intent.scope,
      intent.specificE4ApprovalId ?? null,
      intent.justification,
      firstEvidenceId,
      secondEvidenceId,
      releaseId,
    ],
  );
  const last = rows[1];
  if (!last || rows.length !== 2) return denied;
  const approvals = rows.map((row): Approval => {
    const common = {
      intent,
      actor: Object.freeze({ kind: BREAK_GLASS, realIdentityId: row.actorId } as const),
      designationId: row.designationId,
      evidenceId: row.evidenceId,
      at: Number(row.at),
      validUntil: row.validUntil === null ? null : Number(row.validUntil),
    };
    if (row.action === "first" && (row.role === "owner" || row.role === "delegate"))
      return Object.freeze({ ...common, action: row.action, role: row.role });
    if (row.action === "second" && row.role === "independent-approver")
      return Object.freeze({ ...common, action: row.action, role: row.role });
    throw new Error("Inconsistent Break-Glass approval");
  });

  const proofs = new Map<string, Proof | null>();
  for (const approval of [...approvals].sort((a, b) =>
    a.designationId.localeCompare(b.designationId),
  )) {
    proofs.set(approval.evidenceId, await source.lockProof(client, approval));
  }

  // A new snapshot after both locks detects a concurrent revision, revocation
  // or later action. Check precise PostgreSQL deadlines before projecting ms.
  const {
    rows: [head],
  } = await client.query<{ now: string }>(
    `
    SELECT floor(extract(epoch FROM checked_at)*1000)::bigint AS now
      FROM gestoque_stock.read_break_glass_lifetime($2,$4,$5)
     WHERE pg_current_xact_id()::text=$1 AND (
       ($6::uuid IS NULL AND head_seq=$3 AND state='APPROVED') OR
       ($6::uuid IS NOT NULL AND state='ACTIVE' AND head_seq=$3::bigint+1 AND EXISTS (
         SELECT FROM gestoque_stock.break_glass_events r
          WHERE r.request_id=$2 AND r.version=$4 AND r.seq=head_seq
            AND r.action='release' AND r.evidence_id=$6)))`,
    [last.xid, intent.requestId, last.seq, intent.version, intent.evidenceId, releaseId],
  );
  if (!head) return denied;
  const now = Number(head.now);
  if (!approvals.every((a) => matches(proofs.get(a.evidenceId) ?? null, a, now))) return denied;
  try {
    return projectBreakGlass(intent, approvals, now).state === "APPROVED" ? verified : denied;
  } catch {
    return denied;
  }
}
