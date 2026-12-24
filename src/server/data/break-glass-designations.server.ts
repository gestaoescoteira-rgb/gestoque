import type { Client } from "pg";
import {
  designationWindow,
  sameInstrument,
  type DesignationAct,
} from "@/domain/access/break-glass-designation";
import type { BreakGlassDesignationSource } from "./break-glass-approvals.server";

/** Server-only independent trust boundary. Verify the original act, individual
 * authenticated UUID binding, issuer and current standing through transaction
 * end. Never reconstruct the original from the local index or client input. */
export interface InstitutionalActSource {
  lockVerifiedAct(client: Client, instrumentId: string): Promise<DesignationAct | null>;
}

async function lockChain(
  client: Client,
  originals: InstitutionalActSource | undefined,
  expected: Parameters<typeof designationWindow>[1],
  approvalId: string | null,
) {
  if (!originals) return null;
  const { rows } = await client.query<DesignationAct>(
    `
        SELECT a.id, a.instrument_id AS "instrumentId", a.kind,
               a.actor_id AS "actorId", a.issuer_id AS "issuerId",
               a.association_id AS "associationId", a.mandate_id AS "mandateId",
               a.intent_evidence_id AS "intentEvidenceId", a.capacity, a.power,
               (extract(epoch FROM a.issued_at)*1000)::float8 AS "issuedAt",
               (extract(epoch FROM a.valid_from)*1000)::float8 AS "validFrom",
               (extract(epoch FROM a.valid_until)*1000)::float8 AS "validUntil"
        FROM gestoque_stock.break_glass_designation_acts d
        JOIN gestoque_stock.break_glass_designation_acts a
          ON a.id IN (d.association_id,d.mandate_id,d.id)
        WHERE d.kind='designation' AND d.id=$1 AND d.intent_evidence_id=$3
          AND (($2::uuid IS NULL AND d.capacity='custodian') OR EXISTS (
            SELECT FROM gestoque_stock.break_glass_events e
            JOIN gestoque_stock.break_glass_intents i USING (request_id,version)
            WHERE (e.designation_id=d.id OR (e.action='release' AND d.capacity='executor'
              AND d.actor_id=i.executor_id)) AND e.evidence_id=$2
              AND i.evidence_id=d.intent_evidence_id AND a.registered_at<=e.recorded_at))
          AND current_setting('transaction_isolation')='read committed'
        ORDER BY CASE a.kind WHEN 'association' THEN 1 WHEN 'mandate' THEN 2 ELSE 3 END
        FOR SHARE OF a`,
    [expected.id, approvalId, expected.intentEvidenceId],
  );

  const window = designationWindow(rows, expected);
  if (!window) return null;
  for (const act of rows) {
    const original = await originals.lockVerifiedAct(client, act.instrumentId);
    if (!sameInstrument(act, original)) return null;
  }
  // Separate READ COMMITTED snapshot after all waits. The conflicting
  // revocation trigger must lock the target until its transaction ends.
  const result = await client.query(
    `
        SELECT 1 FROM gestoque_stock.break_glass_designation_acts
        WHERE target_id=ANY($1::uuid[]) LIMIT 1`,
    [rows.map((a) => a.id)],
  );
  return result.rows.length ? null : window;
}

/** Both designations must already have existed when custody was released. */
export function lockReleaseParticipant(
  client: Client,
  originals: InstitutionalActSource,
  expected: Parameters<typeof designationWindow>[1] & { role: "executor" | "custodian" },
  releaseId: string,
) {
  return lockChain(client, originals, expected, releaseId);
}

export async function lockCustodianProof(
  client: Client,
  originals: InstitutionalActSource,
  id: string,
  actorId: string,
  intentEvidenceId: string,
) {
  const {
    rows: [{ now }],
  } = await client.query("SELECT floor(extract(epoch FROM clock_timestamp())*1000)::float8 AS now");
  return lockChain(
    client,
    originals,
    { id, actorId, role: "custodian", intentEvidenceId, at: now },
    null,
  );
}

export function postgresBreakGlassDesignations(
  originals?: InstitutionalActSource,
): BreakGlassDesignationSource {
  return {
    async lockProof(client, approval) {
      const window = await lockChain(
        client,
        originals,
        {
          id: approval.designationId,
          actorId: approval.actor.realIdentityId,
          role: approval.role,
          intentEvidenceId: approval.intent.evidenceId,
          at: approval.at,
        },
        approval.evidenceId,
      );
      if (!window) return null;
      return {
        designationId: approval.designationId,
        actorId: approval.actor.realIdentityId,
        role: approval.role,
        intentEvidenceId: approval.intent.evidenceId,
        approvalId: approval.evidenceId,
        ...window,
        revokedAt: null,
      };
    },
  };
}
