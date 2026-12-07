import type { Client } from "pg";
import { requireTenantContext, type TenantContext } from "@/domain/tenant/tenant";

export interface ReserveApprovedStockItem {
  readonly operationId: string;
  readonly correlationId: string;
  readonly productVariantId: string;
  readonly locationId: string;
  readonly lotId?: string | null;
  readonly quantity: number;
  readonly occurredAt: string;
}

export interface StockBalanceSnapshot {
  readonly physicalQuantity: string;
  readonly reservedQuantity: string;
  readonly availableQuantity: string;
}

/**
 * Reserves stock for an individually approved order item.
 * The caller must verify the approving actor's authority and run this in
 * the same PostgreSQL transaction as the order-item approval.
 * A pre-existing balance row must have been established by an authorized
 * stock-entry/count process; this function never invents opening stock.
 */
export async function reserveApprovedStockItem(
  client: Client,
  context: TenantContext,
  command: ReserveApprovedStockItem,
): Promise<StockBalanceSnapshot> {
  const tenantId = requireTenantContext(context).tenantId;
  if (!command.operationId.trim() || !command.correlationId.trim()) {
    throw new Error("Stock reservation operation and correlation IDs are required");
  }
  if (!Number.isSafeInteger(command.quantity) || command.quantity <= 0) {
    throw new Error("Stock reservation quantity must be a positive safe integer");
  }
  if (!command.productVariantId.trim() || !command.locationId.trim()) {
    throw new Error("Product variant and stock location are required");
  }
  if (!Number.isFinite(Date.parse(command.occurredAt))) {
    throw new Error("A valid stock reservation timestamp is required");
  }
  const lotId = command.lotId ?? "";

  const prior = await client.query(
    `SELECT product_variant_id, location_id, lot_id, event_type, quantity::text,
            correlation_id
       FROM gestoque_stock.stock_balance_events
      WHERE tenant_id = $1 AND operation_id = $2`,
    [tenantId, command.operationId],
  );
  if (prior.rows[0]) {
    const event = prior.rows[0];
    if (
      event.product_variant_id !== command.productVariantId ||
      event.location_id !== command.locationId ||
      event.lot_id !== lotId ||
      event.event_type !== "reserved" ||
      event.quantity !== String(command.quantity) ||
      event.correlation_id !== command.correlationId
    ) {
      throw new Error("Stock operation ID was already used with different data");
    }
    const current = await client.query(
      `SELECT physical_quantity::text, reserved_quantity::text,
              (physical_quantity - reserved_quantity)::text AS available_quantity
         FROM gestoque_stock.stock_balances
        WHERE tenant_id = $1 AND product_variant_id = $2
          AND location_id = $3 AND lot_id = $4`,
      [tenantId, command.productVariantId, command.locationId, lotId],
    );
    if (!current.rows[0]) throw new Error("Stock balance not found for replay");
    return {
      physicalQuantity: current.rows[0].physical_quantity,
      reservedQuantity: current.rows[0].reserved_quantity,
      availableQuantity: current.rows[0].available_quantity,
    };
  }

  const locked = await client.query(
    `SELECT physical_quantity::text, reserved_quantity::text,
            (physical_quantity - reserved_quantity)::text AS available_quantity
       FROM gestoque_stock.stock_balances
      WHERE tenant_id = $1 AND product_variant_id = $2
        AND location_id = $3 AND lot_id = $4
      FOR UPDATE`,
    [tenantId, command.productVariantId, command.locationId, lotId],
  );
  const balance = locked.rows[0];
  if (!balance) throw new Error("Stock balance not initialized for this product, location and lot");
  const available = BigInt(balance.physical_quantity) - BigInt(balance.reserved_quantity);
  if (available < BigInt(command.quantity)) {
    throw new Error("Insufficient available stock for reservation");
  }

  const updated = await client.query(
    `UPDATE gestoque_stock.stock_balances
        SET reserved_quantity = reserved_quantity + $5::numeric,
            updated_at = $6
      WHERE tenant_id = $1 AND product_variant_id = $2
        AND location_id = $3 AND lot_id = $4
      RETURNING physical_quantity::text, reserved_quantity::text,
                (physical_quantity - reserved_quantity)::text AS available_quantity`,
    [
      tenantId,
      command.productVariantId,
      command.locationId,
      lotId,
      String(command.quantity),
      command.occurredAt,
    ],
  );
  await client.query(
    `INSERT INTO gestoque_stock.stock_balance_events
      (tenant_id, operation_id, product_variant_id, location_id, lot_id,
       event_type, quantity, correlation_id, occurred_at)
     VALUES ($1,$2,$3,$4,$5,'reserved',$6,$7,$8)`,
    [
      tenantId,
      command.operationId,
      command.productVariantId,
      command.locationId,
      lotId,
      String(command.quantity),
      command.correlationId,
      command.occurredAt,
    ],
  );
  const result = updated.rows[0];
  return {
    physicalQuantity: result.physical_quantity,
    reservedQuantity: result.reserved_quantity,
    availableQuantity: result.available_quantity,
  };
}
