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

export interface StockBalanceMovementCommand extends ReserveApprovedStockItem {
  readonly authorizationReference: string;
  readonly actorId: string;
}

/** Records an authorized receipt; caller verifies authority and owns the transaction. */
export async function receiveStock(
  client: Client,
  context: TenantContext,
  command: StockBalanceMovementCommand,
): Promise<StockBalanceSnapshot> {
  const tenantId = requireTenantContext(context).tenantId;
  validateMovementCommand(command);
  const lotId = command.lotId ?? "";
  const existing = await findMovement(client, tenantId, command.operationId);
  if (existing) {
    assertMovementReplay(existing, command, "received", lotId);
    return readBalance(
      client,
      tenantId,
      command.productVariantId,
      command.locationId,
      lotId,
    );
  }

  const updated = await client.query(
    `UPDATE gestoque_stock.stock_balances
        SET physical_quantity = physical_quantity + $5::numeric, updated_at = $6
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
  if (!updated.rows[0]) {
    throw new Error("Stock balance must be initialized before receiving stock");
  }
  await insertBalanceEvent(client, tenantId, command, "received", lotId);
  return snapshot(updated.rows[0]);
}

/** Releases only previously reserved stock; it never changes physical quantity. */
export async function releaseReservedStock(
  client: Client,
  context: TenantContext,
  command: StockBalanceMovementCommand,
): Promise<StockBalanceSnapshot> {
  return applyReservedMovement(client, context, command, "released");
}

/** Confirms delivered quantity: reduces physical and reserved quantities atomically. */
export async function fulfillReservedStock(
  client: Client,
  context: TenantContext,
  command: StockBalanceMovementCommand,
): Promise<StockBalanceSnapshot> {
  return applyReservedMovement(client, context, command, "fulfilled");
}

async function applyReservedMovement(
  client: Client,
  context: TenantContext,
  command: StockBalanceMovementCommand,
  type: "released" | "fulfilled",
): Promise<StockBalanceSnapshot> {
  const tenantId = requireTenantContext(context).tenantId;
  validateMovementCommand(command);
  const lotId = command.lotId ?? "";
  const existing = await findMovement(client, tenantId, command.operationId);
  if (existing) {
    assertMovementReplay(existing, command, type, lotId);
    return readBalance(
      client,
      tenantId,
      command.productVariantId,
      command.locationId,
      lotId,
    );
  }

  const locked = await client.query(
    `SELECT physical_quantity::text, reserved_quantity::text
       FROM gestoque_stock.stock_balances
      WHERE tenant_id = $1 AND product_variant_id = $2
        AND location_id = $3 AND lot_id = $4
      FOR UPDATE`,
    [tenantId, command.productVariantId, command.locationId, lotId],
  );
  const row = locked.rows[0];
  if (!row) throw new Error("Stock balance not found");
  if (BigInt(row.reserved_quantity) < BigInt(command.quantity)) {
    throw new Error("Movement exceeds the remaining reserved quantity");
  }
  if (
    type === "fulfilled" &&
    BigInt(row.physical_quantity) < BigInt(command.quantity)
  ) {
    throw new Error("Delivery exceeds physical stock");
  }

  const updated = await client.query(
    `UPDATE gestoque_stock.stock_balances
        SET reserved_quantity = reserved_quantity - $5::numeric,
            physical_quantity = physical_quantity - CASE
              WHEN $6 = 'fulfilled' THEN $5::numeric ELSE 0 END,
            updated_at = $7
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
      type,
      command.occurredAt,
    ],
  );
  await insertBalanceEvent(client, tenantId, command, type, lotId);
  return snapshot(updated.rows[0]);
}

function validateMovementCommand(command: StockBalanceMovementCommand): void {
  if (
    !command.operationId.trim() ||
    !command.correlationId.trim() ||
    !command.actorId.trim() ||
    !command.authorizationReference.trim()
  ) {
    throw new Error(
      "Operation, correlation, actor and authorization reference are required",
    );
  }
  if (!Number.isSafeInteger(command.quantity) || command.quantity <= 0) {
    throw new Error("Stock movement quantity must be a positive safe integer");
  }
  if (
    !command.productVariantId.trim() ||
    !command.locationId.trim() ||
    !Number.isFinite(Date.parse(command.occurredAt))
  ) {
    throw new Error("Valid product, location and timestamp are required");
  }
}

async function findMovement(
  client: Client,
  tenantId: string,
  operationId: string,
) {
  const result = await client.query(
    `SELECT product_variant_id, location_id, lot_id, event_type, quantity::text,
            correlation_id
       FROM gestoque_stock.stock_balance_events
      WHERE tenant_id = $1 AND operation_id = $2`,
    [tenantId, operationId],
  );
  return result.rows[0] ?? null;
}

function assertMovementReplay(
  event: Record<string, unknown>,
  command: StockBalanceMovementCommand,
  type: string,
  lotId: string,
): void {
  if (
    event.product_variant_id !== command.productVariantId ||
    event.location_id !== command.locationId ||
    event.lot_id !== lotId ||
    event.event_type !== type ||
    event.quantity !== String(command.quantity) ||
    event.correlation_id !== command.correlationId
  ) {
    throw new Error("Stock operation ID was already used with different data");
  }
}

async function readBalance(
  client: Client,
  tenantId: string,
  productVariantId: string,
  locationId: string,
  lotId: string,
): Promise<StockBalanceSnapshot> {
  const result = await client.query(
    `SELECT physical_quantity::text, reserved_quantity::text,
            (physical_quantity - reserved_quantity)::text AS available_quantity
       FROM gestoque_stock.stock_balances
      WHERE tenant_id = $1 AND product_variant_id = $2
        AND location_id = $3 AND lot_id = $4`,
    [tenantId, productVariantId, locationId, lotId],
  );
  if (!result.rows[0]) throw new Error("Stock balance not found");
  return snapshot(result.rows[0]);
}

async function insertBalanceEvent(
  client: Client,
  tenantId: string,
  command: StockBalanceMovementCommand,
  type: "received" | "released" | "fulfilled",
  lotId: string,
): Promise<void> {
  await client.query(
    `INSERT INTO gestoque_stock.stock_balance_events
      (tenant_id, operation_id, product_variant_id, location_id, lot_id,
       event_type, quantity, correlation_id, occurred_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      tenantId,
      command.operationId,
      command.productVariantId,
      command.locationId,
      lotId,
      type,
      String(command.quantity),
      command.correlationId,
      command.occurredAt,
    ],
  );
}

function snapshot(row: Record<string, string>): StockBalanceSnapshot {
  return {
    physicalQuantity: row.physical_quantity,
    reservedQuantity: row.reserved_quantity,
    availableQuantity: row.available_quantity,
  };
}
