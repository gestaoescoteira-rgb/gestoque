import type { Client } from "pg";
import type { Reservation } from "@/domain/stock/reservation";
import { requireTenantContext, type TenantContext } from "@/domain/tenant/tenant";

/** Internal insert port. Caller must establish authorization and transaction boundary. */
export async function insertReservation(
  client: Client,
  context: TenantContext,
  reservation: Reservation,
): Promise<void> {
  const tenant = requireTenantContext(context).tenantId;
  if (tenant !== reservation.tenantId) {
    throw new Error("Reservation Tenant mismatch");
  }

  await client.query(
    `INSERT INTO gestoque_stock.stock_reservations
      (tenant_id, id, order_id, request_operation_id, correlation_id,
       request_fingerprint, status, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      tenant,
      reservation.id,
      reservation.orderId,
      reservation.requestOperationId,
      reservation.correlationId,
      reservation.requestFingerprint,
      reservation.status,
      reservation.createdAt,
      reservation.updatedAt,
    ],
  );

  for (const line of reservation.lines) {
    await client.query(
      `INSERT INTO gestoque_stock.stock_reservation_lines
        (tenant_id, reservation_id, line_id, product_variant_id, location_id,
         lot_id, requested_quantity, allocated_quantity, fulfilled_quantity, released_quantity)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        tenant,
        reservation.id,
        line.lineId,
        line.productVariantId,
        line.locationId,
        line.lotId,
        String(line.requestedQuantity),
        String(line.allocatedQuantity),
        String(line.fulfilledQuantity),
        String(line.releasedQuantity),
      ],
    );
  }

  for (const [index, event] of reservation.events.entries()) {
    await client.query(
      `INSERT INTO gestoque_stock.stock_reservation_events
        (tenant_id, reservation_id, operation_id, event_sequence, correlation_id,
         line_id, event_type, quantity, occurred_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        tenant,
        reservation.id,
        event.operationId,
        index + 1,
        event.correlationId,
        event.lineId,
        event.type,
        String(event.quantity),
        event.occurredAt,
      ],
    );
  }
}

/** Exact database representation; numeric quantities remain strings. */
export async function readLockedReservation(
  client: Client,
  context: TenantContext,
  reservationId: string,
) {
  const tenant = requireTenantContext(context).tenantId;
  const parameters = [tenant, reservationId];
  const header = await client.query(
    `SELECT * FROM gestoque_stock.stock_reservations
     WHERE tenant_id = $1 AND id = $2 FOR UPDATE`,
    parameters,
  );
  if (!header.rows[0]) return null;

  const lines = await client.query(
    `SELECT * FROM gestoque_stock.stock_reservation_lines
     WHERE tenant_id = $1 AND reservation_id = $2 ORDER BY line_id`,
    parameters,
  );
  const events = await client.query(
    `SELECT * FROM gestoque_stock.stock_reservation_events
     WHERE tenant_id = $1 AND reservation_id = $2 ORDER BY event_sequence`,
    parameters,
  );
  return { header: header.rows[0], lines: lines.rows, events: events.rows };
}

/** Caller must hold the reservation lock in the same transaction. */
export async function persistReservationTransition(
  client: Client,
  context: TenantContext,
  previous: Reservation,
  next: Reservation,
): Promise<void> {
  const tenant = requireTenantContext(context).tenantId;
  if (previous.tenantId !== tenant || next.tenantId !== tenant || previous.id !== next.id) {
    throw new Error("Reservation Tenant or identity mismatch");
  }
  if (previous === next) return;
  const event = next.events[previous.events.length];
  if (!event || next.events.length !== previous.events.length + 1 || !event.lineId) {
    throw new Error("Expected one reservation transition event");
  }
  const line = next.lines.find((item) => item.lineId === event.lineId);
  if (!line || event.type === "reserved") {
    throw new Error("Invalid reservation transition");
  }
  const updated = await client.query(
    `UPDATE gestoque_stock.stock_reservation_lines
     SET fulfilled_quantity = $4, released_quantity = $5
     WHERE tenant_id = $1 AND reservation_id = $2 AND line_id = $3`,
    [tenant, next.id, line.lineId, String(line.fulfilledQuantity), String(line.releasedQuantity)],
  );
  if (updated.rowCount !== 1) throw new Error("Reservation line not found");

  await client.query(
    `INSERT INTO gestoque_stock.stock_reservation_events
      (tenant_id, reservation_id, operation_id, event_sequence, correlation_id,
       line_id, event_type, quantity, occurred_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      tenant,
      next.id,
      event.operationId,
      next.events.length,
      event.correlationId,
      event.lineId,
      event.type,
      String(event.quantity),
      event.occurredAt,
    ],
  );
  const header = await client.query(
    `UPDATE gestoque_stock.stock_reservations SET status = $3, updated_at = $4
     WHERE tenant_id = $1 AND id = $2`,
    [tenant, next.id, next.status, next.updatedAt],
  );
  if (header.rowCount !== 1) throw new Error("Reservation not found");
}
