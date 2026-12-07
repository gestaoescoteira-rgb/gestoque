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

/** Rebuilds the domain aggregate without silently rounding PostgreSQL NUMERIC values. */
export function reconstructReservation(
  context: TenantContext,
  record: NonNullable<Awaited<ReturnType<typeof readLockedReservation>>>,
): Reservation {
  const tenant = requireTenantContext(context).tenantId;
  const header = record.header as Record<string, unknown>;
  const lines = record.lines as Array<Record<string, unknown>>;
  const events = record.events as Array<Record<string, unknown>>;
  if (header.tenant_id !== tenant) throw new Error("Reservation Tenant mismatch");

  const text = (value: unknown, field: string): string => {
    if (typeof value !== "string" || !value.trim()) throw new Error(`Invalid reservation ${field}`);
    return value;
  };
  const nullableText = (value: unknown, field: string): string | null => {
    if (value === null) return null;
    return text(value, field);
  };
  const quantity = (value: unknown, field: string): number => {
    const parsed = typeof value === "number" ? value : Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      throw new Error(`Reservation ${field} exceeds the supported domain precision`);
    }
    return parsed;
  };
  const timestamp = (value: unknown, field: string): string => {
    const date = value instanceof Date ? value : new Date(String(value));
    if (!Number.isFinite(date.getTime())) throw new Error(`Invalid reservation ${field}`);
    return date.toISOString();
  };
  const status = text(header.status, "status");
  if (!["active", "fulfilled", "released", "closed"].includes(status)) {
    throw new Error("Invalid reservation status");
  }

  const domainLines = lines.map((line) => {
    const requestedQuantity = quantity(line.requested_quantity, "requested quantity");
    const allocatedQuantity = quantity(line.allocated_quantity, "allocated quantity");
    const fulfilledQuantity = quantity(line.fulfilled_quantity, "fulfilled quantity");
    const releasedQuantity = quantity(line.released_quantity, "released quantity");
    if (
      allocatedQuantity > requestedQuantity ||
      fulfilledQuantity + releasedQuantity > allocatedQuantity
    ) {
      throw new Error("Inconsistent reservation line quantities");
    }
    return Object.freeze({
      lineId: text(line.line_id, "line ID"),
      productVariantId: text(line.product_variant_id, "product variant ID"),
      locationId: nullableText(line.location_id, "location ID"),
      lotId: nullableText(line.lot_id, "lot ID"),
      requestedQuantity,
      allocatedQuantity,
      fulfilledQuantity,
      releasedQuantity,
    });
  });
  if (!domainLines.length) throw new Error("Reservation has no lines");

  const domainEvents = events.map((event) => {
    const type = text(event.event_type, "event type");
    if (!["reserved", "fulfilled", "released"].includes(type)) {
      throw new Error("Invalid reservation event type");
    }
    return Object.freeze({
      operationId: text(event.operation_id, "event operation ID"),
      correlationId: text(event.correlation_id, "event correlation ID"),
      lineId: nullableText(event.line_id, "event line ID"),
      type: type as Reservation["events"][number]["type"],
      quantity: quantity(event.quantity, "event quantity"),
      occurredAt: timestamp(event.occurred_at, "event timestamp"),
    });
  });
  if (!domainEvents.length || domainEvents[0]?.type !== "reserved") {
    throw new Error("Reservation history must begin with its reserved event");
  }

  return Object.freeze({
    id: text(header.id, "ID"),
    tenantId: tenant,
    orderId: text(header.order_id, "order ID"),
    requestOperationId: text(header.request_operation_id, "request operation ID"),
    correlationId: text(header.correlation_id, "correlation ID"),
    requestFingerprint: text(header.request_fingerprint, "request fingerprint"),
    status: status as Reservation["status"],
    lines: Object.freeze(domainLines),
    events: Object.freeze(domainEvents),
    createdAt: timestamp(header.created_at, "creation timestamp"),
    updatedAt: timestamp(header.updated_at, "update timestamp"),
  });
}
