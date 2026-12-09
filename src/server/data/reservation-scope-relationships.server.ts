import type { Client } from "pg";

interface ReservationLineKey {
  readonly tenantId: string;
  readonly reservationId: string;
  readonly lineId: string;
}

interface ReservationItemKey extends ReservationLineKey {
  readonly orderId: string;
}

interface InstitutionalReservationItem extends ReservationItemKey {
  readonly itemId: string;
}

/** Implemented by the authoritative order repository, inside the caller's transaction. */
export interface InstitutionalReservationItemSource {
  findReservationItem(
    client: Client,
    key: ReservationItemKey,
  ): Promise<InstitutionalReservationItem | null>;
}

/** Uses the reservation's stored order and the authoritative Item source. */
export async function bindReservationOrderItemInTransaction(
  client: Client,
  line: ReservationLineKey,
  source?: InstitutionalReservationItemSource,
): Promise<boolean> {
  if (!source) return false;
  const key = [line.tenantId, line.reservationId, line.lineId];
  const reservation = await client.query<{ order_id: string }>(
    `SELECT r.order_id FROM gestoque_stock.stock_reservations r
     JOIN gestoque_stock.stock_reservation_lines l
       ON l.tenant_id = r.tenant_id AND l.reservation_id = r.id
     WHERE r.tenant_id = $1 AND r.id = $2 AND l.line_id = $3
     FOR UPDATE OF r, l`,
    key,
  );
  const orderId = reservation.rows[0]?.order_id;
  if (orderId === undefined) return false;
  const item = await source.findReservationItem(client, { ...line, orderId });
  if (
    !item ||
    item.tenantId !== line.tenantId ||
    item.reservationId !== line.reservationId ||
    item.lineId !== line.lineId ||
    item.orderId !== orderId ||
    !item.itemId.trim()
  ) {
    return false;
  }
  await client.query(
    `INSERT INTO gestoque_stock.reservation_line_order_items
       (tenant_id, reservation_id, line_id, order_id, order_item_id)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (tenant_id, reservation_id, line_id) DO NOTHING`,
    [...key, orderId, item.itemId],
  );
  const result = await client.query<{ order_id: string; order_item_id: string }>(
    `SELECT order_id, order_item_id FROM gestoque_stock.reservation_line_order_items
     WHERE tenant_id = $1 AND reservation_id = $2 AND line_id = $3
     FOR SHARE`,
    key,
  );
  const persisted = result.rows[0];
  return persisted?.order_id === orderId && persisted?.order_item_id === item.itemId;
}

export interface OperationalDataNeedKey extends ReservationLineKey {
  readonly operation: string;
  readonly operationId: string;
  readonly grantId: string;
}

interface InstitutionalValidity {
  readonly validFrom: string;
  readonly validUntil: string | null;
  readonly revokedAt: string | null;
}

interface InstitutionalOperationalNeed extends OperationalDataNeedKey, InstitutionalValidity {
  readonly reference: string;
}

/** Reads the institutional decision and holds a share lock on it in the supplied transaction. */
export interface InstitutionalOperationalNeedSource {
  lockOperationalDataNeed(
    client: Client,
    key: OperationalDataNeedKey,
  ): Promise<InstitutionalOperationalNeed | null>;
}

interface ReservationRelationshipKey extends ReservationLineKey {
  readonly membershipId: string;
}

interface InstitutionalRelationship extends InstitutionalValidity {
  readonly id: string;
}

export interface LockedReservationRelationshipEvidence extends ReservationRelationshipKey {
  readonly orderId: string;
  readonly orderItemId: string;
  readonly requesterMembershipId: string;
  readonly ownerMembershipId: string | null;
  readonly associateId: string;
  readonly groupId: string | null;
  readonly sectionId: string | null;
  readonly associateRelationships: readonly InstitutionalRelationship[];
  readonly organizationResponsibilities: readonly InstitutionalRelationship[];
}

/** Reads and locks the current order and applicable institutional relationships. */
export interface InstitutionalReservationRelationshipSource {
  lockReservationRelationships(
    client: Client,
    key: ReservationRelationshipKey,
  ): Promise<LockedReservationRelationshipEvidence | null>;
}

export interface ReservationAuthoritySources {
  readonly operationalNeeds?: InstitutionalOperationalNeedSource;
  readonly relationships?: InstitutionalReservationRelationshipSource;
}

/** Projects a decision read from the trusted source; request data supplies lookup keys only. */
export async function persistOperationalDataNeedInTransaction(
  client: Client,
  key: OperationalDataNeedKey,
  source: InstitutionalOperationalNeedSource,
): Promise<boolean> {
  const need = await source.lockOperationalDataNeed(client, key);
  if (
    !need?.reference.trim() ||
    need.tenantId !== key.tenantId ||
    need.reservationId !== key.reservationId ||
    need.lineId !== key.lineId ||
    need.operation !== key.operation ||
    need.operationId.toLowerCase() !== key.operationId.toLowerCase() ||
    need.grantId.toLowerCase() !== key.grantId.toLowerCase()
  ) {
    return false;
  }
  const result = await client.query(
    `INSERT INTO gestoque_stock.reservation_operational_data_needs AS existing
       (tenant_id, operation_code, operation_instance_id, grant_id, reservation_id, line_id,
        source_reference, valid_from, valid_until, revoked_at)
     SELECT c.tenant_id, c.operation_code, c.operation_instance_id, g.id, c.reservation_id, c.line_id,
            $7, $8::timestamptz, $9::timestamptz, $10::timestamptz
     FROM gestoque_stock.reservation_authority_contexts c
     JOIN gestoque_stock.reservation_grant_resources x
       ON (x.tenant_id, x.reservation_id, x.line_id) = (c.tenant_id, c.reservation_id, c.line_id)
     JOIN gestoque_stock.operation_grants g ON g.id = x.grant_id
       AND g.operation_code = c.operation_code AND g.organizational_scope = c.organizational_scope
       AND g.data_scope = c.data_scope
     WHERE c.tenant_id = $1 AND c.operation_code = $2 AND c.operation_instance_id = $3::uuid
       AND g.id = $4::uuid AND c.reservation_id = $5 AND c.line_id = $6 AND c.data_scope = 'S2'
     ON CONFLICT (tenant_id, operation_code, operation_instance_id, grant_id)
     DO UPDATE SET valid_until = EXCLUDED.valid_until, revoked_at = EXCLUDED.revoked_at
     WHERE existing.source_reference = EXCLUDED.source_reference
       AND existing.valid_from = EXCLUDED.valid_from AND existing.revoked_at IS NULL`,
    [
      key.tenantId,
      key.operation,
      key.operationId,
      key.grantId,
      key.reservationId,
      key.lineId,
      need.reference,
      need.validFrom,
      need.validUntil,
      need.revokedAt,
    ],
  );
  return result.rowCount === 1;
}
