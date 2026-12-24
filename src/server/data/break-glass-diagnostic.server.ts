import type { Client } from "pg";
import {
  BREAK_GLASS,
  type BreakGlassActor,
  type BreakGlassIntent,
} from "@/domain/access/break-glass";
import { recheckReleasedApprovals, type ApprovalPair } from "./break-glass-approvals.server";
import {
  lockReleaseParticipant,
  postgresBreakGlassDesignations,
  type InstitutionalActSource,
} from "./break-glass-designations.server";
import { postgresConnectivity } from "./postgres.server";

export interface DiagnosticSource extends InstitutionalActSource {
  /** Independently lock the current incident assessment for this exact intent. */
  lockIncident(
    client: Client,
    intent: BreakGlassIntent,
  ): Promise<{
    incidentId: string;
    intentEvidenceId: string;
    critical: boolean;
    ordinaryMeansInsufficient: boolean;
    validUntil: number;
  } | null>;
}

type Attempt = ApprovalPair & { releaseId: string; executorDesignationId: string };

/** Internal only. Actor comes from the trusted caller, separately from the
 * requested intent. Caller owns the transaction, including the denial audit. */
export async function assessPostgresDiagnosticInTransaction(
  client: Client,
  actor: BreakGlassActor,
  attempt: Attempt,
  source: DiagnosticSource,
) {
  const {
    intent: i,
    firstEvidenceId,
    secondEvidenceId,
    releaseId,
    executorDesignationId,
  } = attempt;
  const actorId = actor.realIdentityId;
  const target = postgresConnectivity;
  const {
    rows: [request],
  } = await client.query(
    `
 SELECT pg_current_xact_id()::text AS xid, (SELECT audit_id FROM gestoque_stock.break_glass_audit_history
 WHERE request_id=$1 AND version=$2 AND intent_evidence_id=$3 AND action='request'
 AND executor_id=$4 AND operation_code=$5 AND resource_id=$6 AND context_kind=$7
 AND tenant_id IS NULL AND purpose=$8 AND incident_id=$9 AND scope_code=$10
 AND requester_id=$11 AND justification=$12 AND e4_approval_id IS NOT DISTINCT FROM $13::uuid) AS audit_id`,
    [
      i.requestId,
      i.version,
      i.evidenceId,
      actorId,
      target.operation,
      target.resource,
      target.context,
      target.purpose,
      i.incidentId,
      i.scope,
      i.requester.realIdentityId,
      i.justification,
      i.specificE4ApprovalId ?? null,
    ],
  );
  async function deny(reason: string) {
    const result = await client.query(
      `INSERT INTO gestoque_stock.break_glass_diagnostic_denials
 (actor_id,request_audit_id,reason) SELECT $1,$2,$3 WHERE pg_current_xact_id()::text=$4`,
      [actorId, request.audit_id, reason, request.xid],
    );
    if (result.rowCount !== 1) throw new Error("Diagnostic audit transaction required");
    return Object.freeze({ accessGranted: false });
  }
  if (
    !request.audit_id ||
    actor.kind !== BREAK_GLASS ||
    "userId" in actor ||
    !Object.isFrozen(i) ||
    !Object.isFrozen(i.executor) ||
    !Object.isFrozen(i.requester) ||
    i.executor.realIdentityId !== actorId ||
    i.operation !== target.operation ||
    i.resource !== target.resource ||
    i.context !== target.context ||
    i.tenantId !== null ||
    i.purpose !== target.purpose
  )
    return deny("MISMATCH");
  const need = await source.lockIncident(client, i);
  if (
    need?.incidentId !== i.incidentId ||
    need.intentEvidenceId !== i.evidenceId ||
    need.critical !== true ||
    !Number.isSafeInteger(need.validUntil)
  )
    return deny("NEED_UNVERIFIED");
  if (need.ordinaryMeansInsufficient !== true) return deny("ORDINARY_SUFFICIENT");

  const {
    rows: [release],
  } = await client.query(
    `
 SELECT EXISTS(SELECT FROM gestoque_stock.break_glass_custody WHERE request_id=$1 AND version=$2) AS simulated,
 e.actor_id,e.designation_id,floor(extract(epoch FROM e.recorded_at)*1000)::float8 AS at
 FROM (SELECT 1) anchor LEFT JOIN gestoque_stock.break_glass_events e
 ON e.request_id=$1 AND e.version=$2 AND e.action='release' AND e.evidence_id=$3`,
    [i.requestId, i.version, releaseId],
  );
  if (release.simulated) return deny("SIMULATED_CUSTODY");
  if (!release.actor_id) return deny("NO_RELEASE");
  const common = { intentEvidenceId: i.evidenceId, at: release.at };
  const custodian = await lockReleaseParticipant(
    client,
    source,
    { ...common, id: release.designation_id, role: "custodian", actorId: release.actor_id },
    releaseId,
  );
  const executor = await lockReleaseParticipant(
    client,
    source,
    { ...common, id: executorDesignationId, role: "executor", actorId },
    releaseId,
  );
  if (!custodian || !executor) return deny("INVALID_AUTHORITY");
  const approvals = await recheckReleasedApprovals(
    client,
    { intent: i, firstEvidenceId, secondEvidenceId },
    postgresBreakGlassDesignations(source),
    releaseId,
  );
  if (!approvals.dualApprovalVerified) return deny("INVALID_AUTHORITY");
  const { rowCount } = await client.query(
    `
 SELECT FROM gestoque_stock.read_break_glass_lifetime($1,$2,$3)
 WHERE state='ACTIVE' AND checked_at < least(to_timestamp($4::float8/1000),to_timestamp($5::float8/1000),to_timestamp($6::float8/1000))`,
    [
      i.requestId,
      i.version,
      i.evidenceId,
      custodian.validUntil,
      executor.validUntil,
      need.validUntil,
    ],
  );
  if (rowCount !== 1) return deny("INVALID_AUTHORITY");
  // No operational custody verifier exists. Never dispatch target.probe
  // on the strength of a release record or a simulated receipt.
  return deny("NO_OPERATIONAL_CUSTODY");
}
