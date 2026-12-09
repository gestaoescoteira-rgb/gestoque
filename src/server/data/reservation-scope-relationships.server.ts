import type { Client } from "pg";

interface ReservationOrderItemLink {
  readonly tenantId: string;
  readonly reservationId: string;
  readonly lineId: string;
  readonly orderId: string;
  readonly orderItemId: string;
}

/** Persists an authoritative item reference on an internal PostgreSQL transaction. */
export async function bindReservationOrderItemInTransaction(
  client: Client,
  link: ReservationOrderItemLink,
): Promise<boolean> {
  const key = [link.tenantId, link.reservationId, link.lineId];
  await client.query(
    `INSERT INTO gestoque_stock.reservation_line_order_items
       (tenant_id, reservation_id, line_id, order_id, order_item_id)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (tenant_id, reservation_id, line_id) DO NOTHING`,
    [...key, link.orderId, link.orderItemId],
  );
  const result = await client.query<{ order_id: string; order_item_id: string }>(
    `SELECT order_id, order_item_id FROM gestoque_stock.reservation_line_order_items
     WHERE tenant_id = $1 AND reservation_id = $2 AND line_id = $3
     FOR SHARE`,
    key,
  );
  const persisted = result.rows[0];
  return persisted?.order_id === link.orderId && persisted?.order_item_id === link.orderItemId;
}
