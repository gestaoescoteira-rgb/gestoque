import { describe, expect, it } from "vitest";

import { createTenantId } from "@/domain/tenant/tenant";

import {
  openInventoryCut,
  recordInventoryCount,
  recordMovementAfterCut,
  reconcileInventoryCut,
} from "./inventory-cut";

const tenantId = createTenantId("tenant-a");

function reconcile(inventory: ReturnType<typeof openCut>) {
  return reconcileInventoryCut(inventory, {
    operationId: "reconcile-1",
    correlationId: "correlation-reconcile",
    reconciledAt: "2026-12-06T11:00:00.000Z",
    evidenceReference: "reconciliation-evidence-1",
  });
}

function openCut() {
  return openInventoryCut({
    id: "inventory-1",
    tenantId,
    operationId: "open-1",
    scopeReference: "scope-1",
    cutAt: "2026-12-06T10:00:00.000Z",
    snapshot: [
      {
        lineId: "line-1",
        productVariantId: "variant-1",
        locationId: "location-1",
        lotId: null,
        quantityAtCut: 50,
        usableQuantityAtCut: 42,
        committedQuantityAtCut: 5,
        blockedQuantityAtCut: 3,
        externalCustodyQuantityAtCut: 0,
        custody: "internal",
        custodianId: null,
      },
    ],
  });
}

describe("inventory cut domain", () => {
  it("opens a cut with an immutable and identifiable snapshot", () => {
    const inventory = openCut();

    expect(inventory.status).toBe("open");
    expect(inventory.snapshot[0]?.quantityAtCut).toBe(50);
    expect(Object.isFrozen(inventory.snapshot)).toBe(true);
  });

  it("includes movements before the cut in the snapshot, not the post-cut ledger", () => {
    expect(() =>
      recordMovementAfterCut(openCut(), {
        movementId: "movement-before",
        tenantId,
        operationId: "operation-before",
        correlationId: "correlation-before",
        lineId: "line-1",
        quantityDelta: 5,
        occurredAt: "2026-12-06T09:59:59.999Z",
      }),
    ).toThrow("A movement at or before the cut belongs in the snapshot.");
  });

  it("tracks movements after the cut separately from the frozen snapshot", () => {
    const inventory = recordMovementAfterCut(openCut(), {
      movementId: "movement-after",
      tenantId,
      operationId: "operation-after",
      correlationId: "correlation-after",
      lineId: "line-1",
      quantityDelta: 5,
      occurredAt: "2026-12-06T10:01:00.000Z",
    });

    expect(inventory.snapshot[0]?.quantityAtCut).toBe(50);
    expect(inventory.movementsAfterCut).toHaveLength(1);
  });

  it("rejects a post-cut movement from another Tenant", () => {
    expect(() =>
      recordMovementAfterCut(openCut(), {
        movementId: "movement-other-tenant",
        tenantId: createTenantId("tenant-b"),
        operationId: "operation-other-tenant",
        correlationId: "correlation-other-tenant",
        lineId: "line-1",
        quantityDelta: 1,
        occurredAt: "2026-12-06T10:01:00.000Z",
      }),
    ).toThrow("A post-cut movement must belong to the inventory Tenant.");
  });

  it("rejects a count from another Tenant", () => {
    expect(() =>
      recordInventoryCount(openCut(), {
        tenantId: createTenantId("tenant-b"),
        operationId: "count-other-tenant",
        correlationId: "correlation-count",
        lineId: "line-1",
        quantity: 50,
        countedAt: "2026-12-06T10:02:00.000Z",
      }),
    ).toThrow("A physical count must belong to the inventory Tenant.");
  });

  it("replays a known post-cut movement without duplicating it", () => {
    const opened = openCut();
    const movement = {
      movementId: "movement-after",
      tenantId,
      operationId: "operation-after",
      correlationId: "correlation-after",
      lineId: "line-1",
      quantityDelta: 5,
      occurredAt: "2026-12-06T10:01:00.000Z",
    };
    const recorded = recordMovementAfterCut(opened, movement);

    expect(recordMovementAfterCut(recorded, movement)).toBe(recorded);
    expect(recorded.movementsAfterCut).toHaveLength(1);
  });

  it("rejects a second movement ID for an already used operation ID", () => {
    const inventory = recordMovementAfterCut(openCut(), {
      movementId: "movement-1",
      tenantId,
      operationId: "same-operation",
      correlationId: "correlation-1",
      lineId: "line-1",
      quantityDelta: 2,
      occurredAt: "2026-12-06T10:01:00.000Z",
    });

    expect(() =>
      recordMovementAfterCut(inventory, {
        movementId: "movement-2",
        tenantId,
        operationId: "same-operation",
        correlationId: "correlation-1",
        lineId: "line-1",
        quantityDelta: 2,
        occurredAt: "2026-12-06T10:01:00.000Z",
      }),
    ).toThrow("A movement ID cannot be reused with different inventory data.");
  });

  it("includes post-cut movements effective by the physical count timestamp", () => {
    const withMovement = recordMovementAfterCut(openCut(), {
      movementId: "movement-after",
      tenantId,
      operationId: "operation-after",
      correlationId: "correlation-after",
      lineId: "line-1",
      quantityDelta: 5,
      occurredAt: "2026-12-06T10:01:00.000Z",
    });
    const counted = recordInventoryCount(withMovement, {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 53,
      countedAt: "2026-12-06T10:02:00.000Z",
    });
    const reconciled = reconcile(counted);

    expect(reconciled.variances[0]).toEqual({
      lineId: "line-1",
      expectedQuantity: 55,
      countedQuantity: 53,
      variance: -2,
    });
  });

  it("does not include movements occurring after the physical count", () => {
    const withMovement = recordMovementAfterCut(openCut(), {
      movementId: "movement-after-count",
      tenantId,
      operationId: "operation-after-count",
      correlationId: "correlation-after-count",
      lineId: "line-1",
      quantityDelta: 5,
      occurredAt: "2026-12-06T10:03:00.000Z",
    });
    const counted = recordInventoryCount(withMovement, {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 50,
      countedAt: "2026-12-06T10:02:00.000Z",
    });

    expect(reconcile(counted).variances[0]?.expectedQuantity).toBe(50);
  });

  it("preserves recount history and reconciles using the latest count", () => {
    const first = recordInventoryCount(openCut(), {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 48,
      countedAt: "2026-12-06T10:02:00.000Z",
    });
    const recount = recordInventoryCount(first, {
      tenantId,
      operationId: "recount-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 50,
      countedAt: "2026-12-06T10:03:00.000Z",
    });
    const reconciled = reconcile(recount);

    expect(reconciled.counts).toHaveLength(2);
    expect(reconciled.variances[0]?.countedQuantity).toBe(50);
    expect(reconciled.variances[0]?.variance).toBe(0);
  });

  it("records divergence without creating an automatic stock adjustment", () => {
    const counted = recordInventoryCount(openCut(), {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 49,
      countedAt: "2026-12-06T10:02:00.000Z",
    });
    const reconciled = reconcile(counted);

    expect(reconciled.variances[0]?.variance).toBe(-1);
    expect("adjustments" in reconciled).toBe(false);
  });

  it("requires every snapshot line to be counted before reconciliation", () => {
    const inventory = openInventoryCut({
      id: "inventory-2",
      tenantId,
      operationId: "open-2",
      scopeReference: "scope-2",
      cutAt: "2026-12-06T10:00:00.000Z",
      snapshot: [
        {
          lineId: "line-1",
          productVariantId: "variant-1",
          locationId: "location-1",
          lotId: null,
          quantityAtCut: 10,
          usableQuantityAtCut: 10,
          committedQuantityAtCut: 0,
          blockedQuantityAtCut: 0,
          externalCustodyQuantityAtCut: 0,
          custody: "internal",
          custodianId: null,
        },
        {
          lineId: "line-2",
          productVariantId: "variant-2",
          locationId: "location-1",
          lotId: null,
          quantityAtCut: 20,
          usableQuantityAtCut: 20,
          committedQuantityAtCut: 0,
          blockedQuantityAtCut: 0,
          externalCustodyQuantityAtCut: 0,
          custody: "internal",
          custodianId: null,
        },
      ],
    });
    const partialCount = recordInventoryCount(inventory, {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 10,
      countedAt: "2026-12-06T10:02:00.000Z",
    });

    expect(() => reconcile(partialCount)).toThrow(
      "Every snapshot line must have a physical count before reconciliation.",
    );
  });

  it("does not allow reconciliation evidence to predate the latest count", () => {
    const counted = recordInventoryCount(openCut(), {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 50,
      countedAt: "2026-12-06T10:02:00.000Z",
    });

    expect(() =>
      reconcileInventoryCut(counted, {
        operationId: "reconcile-early",
        correlationId: "correlation-reconcile",
        reconciledAt: "2026-12-06T10:01:00.000Z",
        evidenceReference: "early-evidence",
      }),
    ).toThrow("Reconciliation evidence cannot predate the latest physical count.");
  });

  it("replays the same reconciliation evidence without changing the result", () => {
    const counted = recordInventoryCount(openCut(), {
      tenantId,
      operationId: "count-1",
      correlationId: "correlation-count",
      lineId: "line-1",
      quantity: 50,
      countedAt: "2026-12-06T10:02:00.000Z",
    });
    const reconciled = reconcile(counted);

    expect(
      reconcileInventoryCut(reconciled, {
        operationId: "reconcile-1",
        correlationId: "correlation-reconcile",
        reconciledAt: "2026-12-06T11:00:00.000Z",
        evidenceReference: "reconciliation-evidence-1",
      }),
    ).toBe(reconciled);
    const differentEvidence = {
      operationId: "reconcile-2",
      correlationId: "correlation-reconcile",
      reconciledAt: "2026-12-06T11:01:00.000Z",
      evidenceReference: "different-evidence",
    };

    expect(() =>
      reconcileInventoryCut(reconciled, differentEvidence),
    ).toThrow(
      "A reconciled inventory cannot be reconciled again with different evidence.",
    );
  });

  it("rejects snapshot dimensions greater than the physical quantity", () => {
    expect(() =>
      openInventoryCut({
        id: "inventory-invalid",
        tenantId,
        operationId: "open-invalid",
        scopeReference: "scope-invalid",
        cutAt: "2026-12-06T10:00:00.000Z",
        snapshot: [
          {
            lineId: "line-invalid",
            productVariantId: "variant-1",
            locationId: "location-1",
            lotId: null,
            quantityAtCut: 4,
            usableQuantityAtCut: 5,
            committedQuantityAtCut: 0,
            blockedQuantityAtCut: 0,
            externalCustodyQuantityAtCut: 0,
            custody: "internal",
            custodianId: null,
          },
        ],
      }),
    ).toThrow("Snapshot sub-quantities cannot exceed the physical quantity.");
  });

  it("includes external custody in the declared snapshot", () => {
    const inventory = openInventoryCut({
      id: "inventory-3",
      tenantId,
      operationId: "open-3",
      scopeReference: "scope-3",
      cutAt: "2026-12-06T10:00:00.000Z",
      snapshot: [
        {
          lineId: "line-external",
          productVariantId: "variant-1",
          locationId: "external-location",
          lotId: null,
          quantityAtCut: 4,
          usableQuantityAtCut: 4,
          committedQuantityAtCut: 0,
          blockedQuantityAtCut: 0,
          externalCustodyQuantityAtCut: 4,
          custody: "external",
          custodianId: "custodian-1",
        },
      ],
    });

    expect(inventory.snapshot[0]?.custody).toBe("external");
    expect(inventory.snapshot[0]?.custodianId).toBe("custodian-1");
    expect(inventory.snapshot[0]?.externalCustodyQuantityAtCut).toBe(4);
  });
});
