import type { Client } from "pg";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import {
  persistCancellationApprovalNeedInTransaction,
  type CancellationNeedSources,
  type JointCancellationDecision,
} from "./cancellation-approval-need.server";
import { readPersistedAuthorityEvidenceInTransaction } from "./operation-authority.server";

/**
 * Internal record of the authenticated AG's express decision at grant time.
 * A historical row is never sufficient to execute either operation. Revocation
 * belongs to the linked approval. There is no order event or consumption here.
 */
export async function recordJointCancellationDecisionInTransaction(
  client: Client,
  actor: AuthenticatedTenantContext,
  decision: JointCancellationDecision,
  sources?: CancellationNeedSources,
): Promise<"recorded" | null> {
  if (
    !sources ||
    decision.effectCode !== "M5-D12" ||
    !decision.effectInstanceId?.trim() ||
    decision.tenantId !== actor.tenantId ||
    decision.expectedStatus !== "active" ||
    !Number.isSafeInteger(decision.expectedSequence) ||
    decision.expectedSequence < 1 ||
    !decision.validUntil ||
    !decision.conditionalAttestationId
  )
    return null;

  // A denied decision must not leave a new or modified S2 projection even
  // when the caller commits other work in the same transaction.
  await client.query("SAVEPOINT joint_cancellation");
  try {
    const recorded = await recordLockedDecision(client, actor, decision, sources);
    if (!recorded) await client.query("ROLLBACK TO joint_cancellation");
    await client.query("RELEASE SAVEPOINT joint_cancellation");
    return recorded ? "recorded" : null;
  } catch (error) {
    await client.query("ROLLBACK TO joint_cancellation");
    await client.query("RELEASE SAVEPOINT joint_cancellation");
    throw error;
  }
}

async function recordLockedDecision(
  client: Client,
  actor: AuthenticatedTenantContext,
  decision: JointCancellationDecision,
  sources: CancellationNeedSources,
) {
  const projected = await persistCancellationApprovalNeedInTransaction(
    client,
    actor,
    decision,
    sources,
  );
  if (!projected) return false;
  const evidence = await readPersistedAuthorityEvidenceInTransaction(
    client,
    actor,
    {
      operation: "PER-005",
      profile: "administracao_grupo",
      organizationalScope: "E3",
      dataScope: "S2",
    },
    decision.instanceId,
    { id: decision.reservationId, lineId: decision.lineId, quantity: decision.quantity },
    [decision.requesterIdentityId],
    { operationalNeeds: sources.operationalNeeds },
    decision,
  );
  if (!evidence) return false;

  // now() is fixed at BEGIN. Compute the earliest deadline of the locked
  // evidence after all waits, including any stricter complementary requirements.
  const inserted = await client.query<{ approval_id: string }>(
    `WITH deadlines AS (
       SELECT least(g.valid_until,m.valid_until) AS expires
       FROM gestoque_stock.operation_approvals a
       JOIN gestoque_stock.operation_grants g ON g.id=a.grant_id
       JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
       JOIN gestoque_stock.tenant_memberships m ON m.id=p.membership_id
       WHERE a.tenant_id=$1 AND a.operation_code='PER-005' AND a.operation_instance_id=$2
         AND a.revoked_at IS NULL AND a.reservation_context_instance_id=$2 AND a.id=ANY($12::uuid[])
       UNION ALL
       SELECT least(t.valid_until,v.valid_until,g.valid_until,m.valid_until)
       FROM gestoque_stock.reservation_authority_attestations t
       JOIN gestoque_stock.authority_verifier_delegations v
         ON v.definition_id=t.definition_id AND v.grant_id=t.verifier_grant_id
       JOIN gestoque_stock.operation_grants g ON g.id=v.grant_id
       JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
       JOIN gestoque_stock.tenant_memberships m ON m.id=p.membership_id
       WHERE t.tenant_id=$1 AND t.operation_code='PER-005' AND t.operation_instance_id=$2
         AND t.revoked_at IS NULL AND t.id=ANY($13::uuid[])
     ), evidence AS (
       SELECT a.*, c.reservation_id, c.line_id, r.correlation_id,
              least($11::timestamptz, n.valid_until, requester.valid_until,
                    (SELECT min(expires) FROM deadlines)) AS expires
       FROM gestoque_stock.operation_approvals a
       JOIN gestoque_stock.reservation_authority_contexts c
         ON (c.tenant_id,c.operation_code,c.operation_instance_id)=
            (a.tenant_id,a.operation_code,a.reservation_context_instance_id)
       JOIN gestoque_stock.stock_reservations r ON r.tenant_id=c.tenant_id AND r.id=c.reservation_id
       JOIN gestoque_stock.reservation_operational_data_needs n
         ON (n.tenant_id,n.operation_code,n.operation_instance_id,n.grant_id)=
            (a.tenant_id,a.operation_code,a.operation_instance_id,a.grant_id)
       JOIN gestoque_stock.tenant_memberships requester
         ON requester.tenant_id=a.tenant_id AND requester.identity_id=$4
       WHERE a.tenant_id=$1 AND a.operation_instance_id=$2 AND a.id=$3
         AND a.operation_code='PER-005' AND a.revoked_at IS NULL AND n.revoked_at IS NULL
         AND c.expected_event_sequence=$5 AND c.expected_status='active'
     )
     INSERT INTO gestoque_stock.cancellation_release_authorizations
       (approval_id,tenant_id,operation_code,operation_instance_id,effect_code,effect_instance_id,
        requester_identity_id,approver_identity_id,membership_id,grant_id,rule_id,attestation_id,
        order_id,order_item_id,reservation_id,line_id,correlation_id,valid_until)
     SELECT id,tenant_id,operation_code,operation_instance_id,'M5-D12',$6,
            $4,approver_identity_id,$7,grant_id,rule_id,$8,$9,$10,reservation_id,line_id,correlation_id,expires
     FROM evidence WHERE expires > clock_timestamp()
     ON CONFLICT DO NOTHING RETURNING approval_id`,
    [
      actor.tenantId,
      decision.instanceId,
      decision.approvalId,
      decision.requesterIdentityId,
      decision.expectedSequence,
      decision.effectInstanceId,
      actor.membership.id,
      decision.conditionalAttestationId,
      decision.orderId,
      decision.itemId,
      decision.validUntil,
      evidence.approvalIds,
      evidence.attestationIds,
    ],
  );
  if (!inserted.rowCount) return false;
  // A unique-index or foreign-key wait can also outlive the authorization.
  const fresh = await client.query(
    `SELECT 1 FROM gestoque_stock.cancellation_release_authorizations
     WHERE approval_id=$1 AND valid_until > clock_timestamp()`,
    [decision.approvalId],
  );
  return fresh.rowCount === 1;
}
