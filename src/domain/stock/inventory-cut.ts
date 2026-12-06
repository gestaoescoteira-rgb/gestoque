/**
 * Pure inventory-cut calculations only. The caller must provide a consistent
 * snapshot and enforce approved authorization. Durable movement capture,
 * isolation, and transactional cut semantics are not implemented here.
 */
import type { TenantId } from "@/domain/tenant/tenant";

export interface InventorySnapshotLine {
  readonly lineId: string;
  readonly productVariantId: string;
  readonly locationId: string;
  readonly lotId: string | null;
  readonly quantityAtCut: number;
  readonly usableQuantityAtCut: number;
  readonly committedQuantityAtCut: number;
  readonly blockedQuantityAtCut: number;
  readonly externalCustodyQuantityAtCut: number;
  readonly custody: "internal" | "external";
  readonly custodianId: string | null;
}

export interface InventoryMovementAfterCut {
  readonly movementId: string;
  readonly tenantId: TenantId;
  readonly operationId: string;
  readonly correlationId: string;
  readonly lineId: string;
  readonly quantityDelta: number;
  readonly occurredAt: string;
}

export interface InventoryCount {
  readonly tenantId: TenantId;
  readonly operationId: string;
  readonly correlationId: string;
  readonly lineId: string;
  readonly quantity: number;
  readonly countedAt: string;
  readonly countNumber: number;
}

export interface InventoryVariance {
  readonly lineId: string;
  readonly expectedQuantity: number;
  readonly countedQuantity: number;
  readonly variance: number;
}

export interface InventoryReconciliationEvidence {
  readonly operationId: string;
  readonly correlationId: string;
  readonly reconciledAt: string;
  readonly evidenceReference: string;
}

export interface InventoryCut {
  readonly id: string;
  readonly tenantId: TenantId;
  readonly operationId: string;
  readonly scopeReference: string;
  readonly cutAt: string;
  readonly status: "open" | "counting" | "reconciled";
  readonly snapshot: readonly InventorySnapshotLine[];
  readonly movementsAfterCut: readonly InventoryMovementAfterCut[];
  readonly counts: readonly InventoryCount[];
  readonly variances: readonly InventoryVariance[];
  readonly reconciliation: InventoryReconciliationEvidence | null;
}

export interface OpenInventoryCutCommand {
  readonly id: string;
  readonly tenantId: TenantId;
  readonly operationId: string;
  readonly scopeReference: string;
  readonly cutAt: string;
  readonly snapshot: readonly InventorySnapshotLine[];
}

export function openInventoryCut(command: OpenInventoryCutCommand): InventoryCut {
  requireText(command.id, "Inventory ID");
  requireText(command.operationId, "Operation ID");
  requireText(command.scopeReference, "Inventory scope");
  requireTimestamp(command.cutAt);

  if (!command.tenantId) {
    throw new Error("Tenant is required.");
  }
  if (command.snapshot.length === 0) {
    throw new Error("An inventory cut requires at least one snapshot line.");
  }

  const lineIds = new Set<string>();
  const snapshot = command.snapshot.map((line) => {
    requireText(line.lineId, "Snapshot line ID");
    requireText(line.productVariantId, "Product variation ID");
    requireText(line.locationId, "Location ID");
    requireNonNegativeQuantity(line.quantityAtCut, "Snapshot quantity");
    requireNonNegativeQuantity(line.usableQuantityAtCut, "Usable snapshot quantity");
    requireNonNegativeQuantity(line.committedQuantityAtCut, "Committed snapshot quantity");
    requireNonNegativeQuantity(line.blockedQuantityAtCut, "Blocked snapshot quantity");
    requireNonNegativeQuantity(
      line.externalCustodyQuantityAtCut,
      "External custody snapshot quantity",
    );

    if (
      line.usableQuantityAtCut > line.quantityAtCut ||
      line.committedQuantityAtCut > line.quantityAtCut ||
      line.blockedQuantityAtCut > line.quantityAtCut ||
      line.externalCustodyQuantityAtCut > line.quantityAtCut
    ) {
      throw new Error("Snapshot sub-quantities cannot exceed the physical quantity.");
    }

    if (lineIds.has(line.lineId)) {
      throw new Error("Snapshot line IDs must be unique.");
    }
    lineIds.add(line.lineId);

    if (line.custody === "external") {
      requireText(line.custodianId ?? "", "External custodian ID");
    } else if (line.custodianId !== null) {
      throw new Error("Internal custody cannot declare an external custodian.");
    }

    return Object.freeze({ ...line });
  });

  return Object.freeze({
    id: command.id,
    tenantId: command.tenantId,
    operationId: command.operationId,
    scopeReference: command.scopeReference,
    cutAt: command.cutAt,
    status: "open",
    snapshot: Object.freeze(snapshot),
    movementsAfterCut: Object.freeze([]),
    counts: Object.freeze([]),
    variances: Object.freeze([]),
    reconciliation: null,
  });
}

export function recordMovementAfterCut(
  inventory: InventoryCut,
  movement: InventoryMovementAfterCut,
): InventoryCut {
  if (inventory.status === "reconciled") {
    throw new Error("A reconciled inventory cut cannot accept new movements.");
  }

  requireText(movement.movementId, "Movement ID");
  requireText(movement.operationId, "Operation ID");
  requireText(movement.correlationId, "Correlation ID");
  requireTimestamp(movement.occurredAt);

  if (movement.tenantId !== inventory.tenantId) {
    throw new Error("A post-cut movement must belong to the inventory Tenant.");
  }
  if (!Number.isSafeInteger(movement.quantityDelta) || movement.quantityDelta === 0) {
    throw new Error("Movement quantity delta must be a non-zero safe integer.");
  }
  if (Date.parse(movement.occurredAt) <= Date.parse(inventory.cutAt)) {
    throw new Error("A movement at or before the cut belongs in the snapshot.");
  }
  if (!inventory.snapshot.some((line) => line.lineId === movement.lineId)) {
    throw new Error("Movement line is outside the inventory cut scope.");
  }

  const existing = inventory.movementsAfterCut.find(
    (item) => item.movementId === movement.movementId || item.operationId === movement.operationId,
  );
  if (existing) {
    if (
      existing.movementId !== movement.movementId ||
      existing.tenantId !== movement.tenantId ||
      existing.operationId !== movement.operationId ||
      existing.correlationId !== movement.correlationId ||
      existing.lineId !== movement.lineId ||
      existing.quantityDelta !== movement.quantityDelta ||
      existing.occurredAt !== movement.occurredAt
    ) {
      throw new Error("A movement ID cannot be reused with different inventory data.");
    }
    return inventory;
  }

  return Object.freeze({
    ...inventory,
    movementsAfterCut: Object.freeze([
      ...inventory.movementsAfterCut,
      Object.freeze({ ...movement }),
    ]),
  });
}

export function recordInventoryCount(
  inventory: InventoryCut,
  count: Omit<InventoryCount, "countNumber">,
): InventoryCut {
  if (inventory.status === "reconciled") {
    throw new Error("A reconciled inventory cut cannot accept new counts.");
  }

  requireText(count.operationId, "Count operation ID");
  requireText(count.correlationId, "Count correlation ID");
  requireTimestamp(count.countedAt);

  if (count.tenantId !== inventory.tenantId) {
    throw new Error("A physical count must belong to the inventory Tenant.");
  }
  requireNonNegativeQuantity(count.quantity, "Counted quantity");

  if (Date.parse(count.countedAt) < Date.parse(inventory.cutAt)) {
    throw new Error("A physical count cannot precede the inventory cut.");
  }
  if (!inventory.snapshot.some((line) => line.lineId === count.lineId)) {
    throw new Error("Count line is outside the inventory cut scope.");
  }

  const existing = inventory.counts.find((item) => item.operationId === count.operationId);
  if (existing) {
    if (
      existing.tenantId !== count.tenantId ||
      existing.correlationId !== count.correlationId ||
      existing.lineId !== count.lineId ||
      existing.quantity !== count.quantity ||
      existing.countedAt !== count.countedAt
    ) {
      throw new Error("A count operation ID cannot be reused with different inventory data.");
    }
    return inventory;
  }

  const countNumber = inventory.counts.filter((item) => item.lineId === count.lineId).length + 1;

  return Object.freeze({
    ...inventory,
    status: "counting",
    counts: Object.freeze([...inventory.counts, Object.freeze({ ...count, countNumber })]),
  });
}

/**
 * Reconciles the latest count per line against the immutable cut plus movements
 * effective by that count's timestamp. This records variances only; it never
 * creates or authorizes stock adjustments.
 */
export function reconcileInventoryCut(
  inventory: InventoryCut,
  evidence: InventoryReconciliationEvidence,
): InventoryCut {
  requireText(evidence.operationId, "Reconciliation operation ID");
  requireText(evidence.correlationId, "Reconciliation correlation ID");
  requireText(evidence.evidenceReference, "Reconciliation evidence reference");
  requireTimestamp(evidence.reconciledAt);

  if (inventory.status === "reconciled") {
    if (
      inventory.reconciliation?.operationId === evidence.operationId &&
      inventory.reconciliation.correlationId === evidence.correlationId &&
      inventory.reconciliation.reconciledAt === evidence.reconciledAt &&
      inventory.reconciliation.evidenceReference === evidence.evidenceReference
    ) {
      return inventory;
    }
    throw new Error("A reconciled inventory cannot be reconciled again with different evidence.");
  }
  if (inventory.counts.length === 0) {
    throw new Error("At least one physical count is required before reconciliation.");
  }

  const latestCounts = new Map<string, InventoryCount>();
  for (const count of inventory.counts) {
    latestCounts.set(count.lineId, count);
  }

  const latestCountTimestamp = Math.max(
    ...Array.from(latestCounts.values(), (count) => Date.parse(count.countedAt)),
  );
  if (Date.parse(evidence.reconciledAt) < latestCountTimestamp) {
    throw new Error("Reconciliation evidence cannot predate the latest physical count.");
  }

  const variances: InventoryVariance[] = [];
  for (const line of inventory.snapshot) {
    const count = latestCounts.get(line.lineId);
    if (!count) {
      throw new Error("Every snapshot line must have a physical count before reconciliation.");
    }

    const movementDelta = inventory.movementsAfterCut
      .filter(
        (movement) =>
          movement.lineId === line.lineId &&
          Date.parse(movement.occurredAt) <= Date.parse(count.countedAt),
      )
      .reduce((total, movement) => total + movement.quantityDelta, 0);
    const expectedQuantity = line.quantityAtCut + movementDelta;

    if (expectedQuantity < 0) {
      throw new Error("Post-cut movements cannot produce a negative expected quantity.");
    }

    variances.push(
      Object.freeze({
        lineId: line.lineId,
        expectedQuantity,
        countedQuantity: count.quantity,
        variance: count.quantity - expectedQuantity,
      }),
    );
  }

  return Object.freeze({
    ...inventory,
    status: "reconciled",
    variances: Object.freeze(variances),
    reconciliation: Object.freeze({ ...evidence }),
  });
}

function requireText(value: string, label: string): void {
  if (!value.trim()) {
    throw new Error(`${label} is required.`);
  }
}

function requireTimestamp(value: string): void {
  if (!Number.isFinite(Date.parse(value))) {
    throw new Error("A valid event timestamp is required.");
  }
}

function requireNonNegativeQuantity(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${label} must be a non-negative safe integer.`);
  }
}
