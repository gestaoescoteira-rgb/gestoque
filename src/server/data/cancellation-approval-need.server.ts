import type { Client } from "pg";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { setOperationGrantContext } from "./operation-grants.server";
import {
  persistOperationalDataNeedInTransaction,
  type InstitutionalOperationalNeedSource,
} from "./reservation-scope-relationships.server";

interface CancellationParcel {
  readonly tenantId: string;
  readonly instanceId: string;
  readonly requesterIdentityId: string;
  readonly orderId: string;
  readonly itemId: string;
  readonly reservationId: string;
  readonly lineId: string;
  readonly quantity: number;
}

/** The authenticated AG's explicit decision, separate from the request and
 * from any later order event. These fields must match locked records. */
export interface JointCancellationDecision extends CancellationParcel {
  readonly approvalId: string;
  readonly grantId: string;
  readonly conditionalAttestationId: string;
  readonly effectCode: "M5-D12";
  readonly effectInstanceId: string;
  readonly expectedStatus: "active";
  readonly expectedSequence: number;
  readonly validUntil: string;
}

/** Server repositories only. The request must come from the authoritative
 * order/item records, with ownership or representation verified and locked.
 * No production implementation is available before F2/F4. */
export interface CancellationNeedSources {
  lockCancellationParcel(
    client: Client,
    tenantId: string,
    instanceId: string,
    reservationId: string,
    lineId: string,
  ): Promise<CancellationParcel | null>;
  readonly operationalNeeds: InstitutionalOperationalNeedSource;
}

/** Projects only the AG grant's S2 need in the caller's transaction.
 * A stored projection is neither a cancellation nor an authorization for D12.
 * It cannot replace a live source, the authority evaluator or the origin event. */
export async function persistCancellationApprovalNeedInTransaction(
  client: Client,
  actor: AuthenticatedTenantContext,
  key:
    | JointCancellationDecision
    | (Pick<CancellationParcel, "instanceId" | "reservationId" | "lineId"> & {
        readonly approvalId: string;
      }),
  sources?: CancellationNeedSources,
): Promise<"projected" | null> {
  if (!sources) return null;
  const { tenantId } = actor;
  const { instanceId, reservationId, lineId, approvalId } = key;
  await setOperationGrantContext(client, actor);
  // Lock the resource before reading its event sequence in a fresh snapshot.
  const resource = await client.query<{ order_id: string; order_item_id: string }>(
    `SELECT r.order_id,i.order_item_id FROM gestoque_stock.stock_reservations r
     JOIN gestoque_stock.stock_reservation_lines l ON l.tenant_id=r.tenant_id AND l.reservation_id=r.id
     JOIN gestoque_stock.reservation_line_order_items i
       ON (i.tenant_id,i.reservation_id,i.line_id)=(l.tenant_id,l.reservation_id,l.line_id)
     WHERE r.tenant_id=$1 AND r.id=$2 AND l.line_id=$3 AND r.status='active'
       AND current_setting('gestoque.tenant_id',true)=$1
       AND current_setting('gestoque.identity_id',true)=$4
       AND current_setting('transaction_isolation') IN ('read committed','read uncommitted')
     FOR UPDATE OF r,l FOR SHARE OF i`,
    [tenantId, reservationId, lineId, actor.identity.userId.toLowerCase()],
  );
  const binding = resource.rows[0];
  if (!binding) return null;
  const parcel = await sources.lockCancellationParcel(
    client,
    tenantId,
    instanceId,
    reservationId,
    lineId,
  );
  if (
    !parcel ||
    parcel.tenantId !== tenantId ||
    parcel.instanceId !== instanceId ||
    parcel.reservationId !== reservationId ||
    parcel.lineId !== lineId ||
    parcel.orderId !== binding.order_id ||
    parcel.itemId !== binding.order_item_id ||
    !Number.isSafeInteger(parcel.quantity) ||
    parcel.quantity <= 0
  )
    return null;

  const decision = "effectCode" in key ? key : null;
  if (decision) {
    if (
      decision.orderId !== parcel.orderId ||
      decision.itemId !== parcel.itemId ||
      decision.quantity !== parcel.quantity ||
      decision.requesterIdentityId !== parcel.requesterIdentityId ||
      decision.tenantId !== tenantId
    )
      return null;
    // Acquire the evaluator's rule lock before taking any shared approval
    // locks. Two decisions for different reservations must not both upgrade.
    await client.query(
      `SELECT id FROM gestoque_stock.operation_authority_rules
       WHERE tenant_id=$1 AND operation_code='PER-005' AND revoked_at IS NULL FOR UPDATE`,
      [tenantId],
    );
  }

  // Follow the approval's own grant, never a different grant held by the same actor.
  const result = await client.query<{ grant_id: string; expires: string | null }>(
    `SELECT a.grant_id, least(g.valid_until,m.valid_until,requester.valid_until)::text AS expires
     FROM gestoque_stock.operation_approvals a
     JOIN gestoque_stock.operation_authority_rules rule ON rule.id=a.rule_id
     JOIN gestoque_stock.reservation_authority_contexts c
       ON (c.tenant_id,c.operation_code,c.operation_instance_id)=
          (a.tenant_id,a.operation_code,a.reservation_context_instance_id)
     JOIN gestoque_stock.reservation_grant_resources x
       ON (x.tenant_id,x.reservation_id,x.line_id)=(c.tenant_id,c.reservation_id,c.line_id)
       AND x.grant_id=a.grant_id
     JOIN gestoque_stock.operation_grants g ON g.id=a.grant_id
     JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
     JOIN gestoque_stock.tenant_memberships m ON m.id=p.membership_id
     JOIN gestoque_stock.tenant_memberships requester ON requester.tenant_id=a.tenant_id
       AND requester.identity_id=$9::uuid AND requester.identity_id<>a.approver_identity_id
     WHERE a.tenant_id=$1 AND a.id=$2 AND a.operation_code='PER-005' AND a.operation_instance_id=$3
       AND c.reservation_id=$4 AND c.line_id=$5 AND c.requested_quantity=$6::numeric
       AND c.requested_quantity <= (
         SELECT allocated_quantity-fulfilled_quantity-released_quantity
         FROM gestoque_stock.stock_reservation_lines
         WHERE tenant_id=$1 AND reservation_id=$4 AND line_id=$5)
       AND c.expected_status='active' AND c.expected_event_sequence=(
         SELECT max(event_sequence) FROM gestoque_stock.stock_reservation_events
         WHERE tenant_id=$1 AND reservation_id=$4)
       AND c.organizational_scope='E3' AND c.data_scope='S2'
       AND g.operation_code=a.operation_code AND g.organizational_scope=c.organizational_scope
       AND g.data_scope=c.data_scope AND g.revoked_at IS NULL AND g.valid_from<=a.created_at
       AND p.profile_code='administracao_grupo' AND p.revoked_at IS NULL AND p.created_at<=a.created_at
       AND m.tenant_id=a.tenant_id AND m.id=$7 AND m.identity_id=$8 AND m.identity_id=a.approver_identity_id
       AND m.status='active' AND (m.valid_from IS NULL OR m.valid_from<=a.created_at)
       AND requester.status='active' AND (requester.valid_from IS NULL OR requester.valid_from<=a.created_at)
       AND rule.revoked_at IS NULL AND rule.created_at<=a.created_at
       AND a.revoked_at IS NULL AND a.created_at<=statement_timestamp()
       AND (g.valid_until IS NULL OR g.valid_until>=statement_timestamp())
       AND (m.valid_until IS NULL OR m.valid_until>=statement_timestamp())
       AND (requester.valid_until IS NULL OR requester.valid_until>=statement_timestamp())
     FOR SHARE OF rule,a,c,x,g,p,m,requester`,
    [
      tenantId,
      approvalId,
      instanceId,
      reservationId,
      lineId,
      parcel.quantity,
      actor.membership.id,
      actor.identity.userId,
      parcel.requesterIdentityId,
    ],
  );
  const approval = result.rows[0];
  if (!approval || (decision && decision.grantId !== approval.grant_id)) return null;
  await client.query("SAVEPOINT cancellation_need");
  const projected = await persistOperationalDataNeedInTransaction(
    client,
    {
      tenantId,
      reservationId,
      lineId,
      operation: "PER-005",
      operationId: instanceId,
      grantId: approval.grant_id,
    },
    {
      async lockOperationalDataNeed(connection, needKey) {
        const need = await sources.operationalNeeds.lockOperationalDataNeed(connection, needKey);
        if (!need || need.revokedAt !== null) return null;
        // A lock wait can outlive the grant. Use the database clock after all reads.
        const current = await connection.query(
          `SELECT 1 WHERE $1::timestamptz <= statement_timestamp()
           AND ($2::timestamptz IS NULL OR $2 >= statement_timestamp())
           AND ($3::timestamptz IS NULL OR $3 >= statement_timestamp())`,
          [need.validFrom, need.validUntil, approval.expires],
        );
        return current.rowCount ? need : null;
      },
    },
  );
  // The UPSERT may have waited on a competing projection. A stale update
  // must be undone even if the caller subsequently commits this transaction.
  const fresh =
    projected &&
    (
      await client.query(
        `SELECT 1 FROM gestoque_stock.reservation_operational_data_needs
     WHERE tenant_id=$1 AND operation_code='PER-005' AND operation_instance_id=$2 AND grant_id=$3
       AND revoked_at IS NULL AND valid_from<=statement_timestamp()
       AND (valid_until IS NULL OR valid_until>=statement_timestamp())
       AND ($4::timestamptz IS NULL OR $4>=statement_timestamp())`,
        [tenantId, instanceId, approval.grant_id, approval.expires],
      )
    ).rowCount === 1;
  if (!fresh) await client.query("ROLLBACK TO cancellation_need");
  await client.query("RELEASE SAVEPOINT cancellation_need");
  return fresh ? "projected" : null;
}
