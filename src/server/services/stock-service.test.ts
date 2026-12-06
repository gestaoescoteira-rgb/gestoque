import { describe, expect, it } from "vitest";

import { createTenantContext, createTenantId } from "@/domain/tenant/tenant";

import { createDevelopmentDatabase } from "../data/development-database";
import {
  authorizeDevelopmentExecutionResume,
  completeDevelopmentExecutionResume,
  createDevelopmentExecution,
  createDevelopmentReservation,
  fulfillDevelopmentReservation,
  openDevelopmentInventoryCut,
  reconcileDevelopmentExecution,
  reconcileDevelopmentInventoryCut,
  recordDevelopmentExecutionOutcome,
  recordDevelopmentInventoryCount,
  recordDevelopmentInventoryMovement,
  releaseDevelopmentReservation,
  startDevelopmentExecution,
} from "./stock-service";

const tenantA = createTenantId("tenant-a");
const tenantB = createTenantId("tenant-b");
const contextA = createTenantContext(tenantA);
const contextB = createTenantContext(tenantB);

function reservationCommand() {
  return {
    id: "reservation-1",
    tenantId: tenantA,
    orderId: "order-1",
    operationId: "reserve-1",
    correlationId: "correlation-1",
    occurredAt: "2026-12-06T10:00:00.000Z",
    lines: [
      {
        lineId: "line-1",
        productVariantId: "variant-1",
        locationId: "location-1",
        lotId: null,
        requestedQuantity: 3,
        availableQuantity: 5,
      },
    ],
  };
}

function inventoryCommand() {
  return {
    id: "inventory-1",
    tenantId: tenantA,
    operationId: "open-inventory-1",
    scopeReference: "scope-1",
    cutAt: "2026-12-06T10:00:00.000Z",
    snapshot: [
      {
        lineId: "line-1",
        productVariantId: "variant-1",
        locationId: "location-1",
        lotId: null,
        quantityAtCut: 10,
        usableQuantityAtCut: 8,
        committedQuantityAtCut: 2,
        blockedQuantityAtCut: 0,
        externalCustodyQuantityAtCut: 0,
        custody: "internal" as const,
        custodianId: null,
      },
    ],
  };
}

function executionCommand() {
  return {
    id: "execution-1",
    tenantId: tenantA,
    operationId: "command-1",
    correlationId: "correlation-1",
    commandReference: "stock-transfer-1",
    occurredAt: "2026-12-06T10:00:00.000Z",
  };
}

describe("M5 stock development services", () => {
  it("persists reservation creation, replay, fulfillment and release in Tenant-scoped simulated storage", () => {
    const database = createDevelopmentDatabase();
    const command = reservationCommand();
    const created = createDevelopmentReservation(contextA, command, database);

    expect(createDevelopmentReservation(contextA, command, database)).toEqual(created);
    expect(database.reservations.list(contextA)).toHaveLength(1);
    expect(database.reservations.list(contextB)).toHaveLength(0);

    const fulfilled = fulfillDevelopmentReservation(
      contextA,
      created.id,
      {
        operationId: "fulfill-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:01:00.000Z",
        lineId: "line-1",
        quantity: 1,
      },
      database,
    );
    expect(fulfilled.lines[0]?.fulfilledQuantity).toBe(1);
    const replayedFulfillment = fulfillDevelopmentReservation(
      contextA,
      created.id,
      {
        operationId: "fulfill-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:01:00.000Z",
        lineId: "line-1",
        quantity: 1,
      },
      database,
    );
    expect(replayedFulfillment.events).toHaveLength(2);
    expect(replayedFulfillment.lines[0]?.fulfilledQuantity).toBe(1);

    const released = releaseDevelopmentReservation(
      contextA,
      created.id,
      {
        operationId: "release-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:02:00.000Z",
        lineId: "line-1",
        quantity: 2,
      },
      database,
    );
    expect(released.status).toBe("closed");
    expect(released.lines[0]?.releasedQuantity).toBe(2);
  });

  it("rejects reservation commands whose Tenant differs from the active context", () => {
    const command = { ...reservationCommand(), tenantId: tenantB };
    expect(() =>
      createDevelopmentReservation(contextA, command, createDevelopmentDatabase()),
    ).toThrow("The command Tenant must match the active Tenant context.");
  });

  it("persists inventory cut, movement, count and reconciliation in Tenant-scoped storage", () => {
    const database = createDevelopmentDatabase();
    const opened = openDevelopmentInventoryCut(contextA, inventoryCommand(), database);

    expect(openDevelopmentInventoryCut(contextA, inventoryCommand(), database)).toEqual(opened);
    expect(database.inventoryCuts.list(contextB)).toHaveLength(0);

    const withMovement = recordDevelopmentInventoryMovement(
      contextA,
      opened.id,
      {
        movementId: "movement-1",
        tenantId: tenantA,
        operationId: "movement-operation-1",
        correlationId: "correlation-1",
        lineId: "line-1",
        quantityDelta: -1,
        occurredAt: "2026-12-06T10:01:00.000Z",
      },
      database,
    );
    expect(withMovement.movementsAfterCut).toHaveLength(1);
    const replayedMovement = recordDevelopmentInventoryMovement(
      contextA,
      opened.id,
      {
        movementId: "movement-1",
        tenantId: tenantA,
        operationId: "movement-operation-1",
        correlationId: "correlation-1",
        lineId: "line-1",
        quantityDelta: -1,
        occurredAt: "2026-12-06T10:01:00.000Z",
      },
      database,
    );
    expect(replayedMovement.movementsAfterCut).toHaveLength(1);

    const counted = recordDevelopmentInventoryCount(
      contextA,
      opened.id,
      {
        tenantId: tenantA,
        operationId: "count-1",
        correlationId: "correlation-1",
        lineId: "line-1",
        quantity: 9,
        countedAt: "2026-12-06T10:02:00.000Z",
      },
      database,
    );
    expect(counted.counts).toHaveLength(1);

    const reconciled = reconcileDevelopmentInventoryCut(
      contextA,
      opened.id,
      {
        operationId: "reconcile-1",
        correlationId: "correlation-1",
        reconciledAt: "2026-12-06T10:03:00.000Z",
        evidenceReference: "evidence-1",
      },
      database,
    );
    expect(reconciled.status).toBe("reconciled");
    expect(reconciled.variances[0]?.variance).toBe(0);
    expect(
      reconcileDevelopmentInventoryCut(
        contextA,
        opened.id,
        {
          operationId: "reconcile-1",
          correlationId: "correlation-1",
          reconciledAt: "2026-12-06T10:03:00.000Z",
          evidenceReference: "evidence-1",
        },
        database,
      ),
    ).toEqual(reconciled);
  });

  it("persists execution, uncertainty, reconciliation and explicitly authorized resumption", () => {
    const database = createDevelopmentDatabase();
    const created = createDevelopmentExecution(contextA, executionCommand(), database);
    expect(createDevelopmentExecution(contextA, executionCommand(), database)).toEqual(created);

    const processing = startDevelopmentExecution(
      contextA,
      created.id,
      {
        operationId: "start-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:01.000Z",
      },
      database,
    );
    const uncertain = recordDevelopmentExecutionOutcome(
      contextA,
      created.id,
      {
        operationId: "uncertain-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:02.000Z",
      },
      "pending_reconciliation",
      database,
    );
    expect(processing.state).toBe("processing");
    expect(uncertain.state).toBe("pending_reconciliation");

    const reconciled = reconcileDevelopmentExecution(
      contextA,
      created.id,
      {
        operationId: "reconcile-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:01:00.000Z",
        evidenceReference: "evidence-1",
      },
      "partial",
      database,
    );
    expect(reconciled.state).toBe("reconciled");

    const authorized = authorizeDevelopmentExecutionResume(
      contextA,
      created.id,
      {
        operationId: "resume-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:02:00.000Z",
        actorId: "fictional-actor-1",
        authorizationReference: "fictional-authorization-1",
        reason: "Retomada simulada após reconciliação",
      },
      { isAuthorized: () => true },
      database,
    );
    expect(authorized.state).toBe("resume_authorized");
    const replayedAuthorization = authorizeDevelopmentExecutionResume(
      contextA,
      created.id,
      {
        operationId: "resume-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:02:00.000Z",
        actorId: "fictional-actor-1",
        authorizationReference: "fictional-authorization-1",
        reason: "Retomada simulada após reconciliação",
      },
      { isAuthorized: () => false },
      database,
    );
    expect(replayedAuthorization.events).toHaveLength(4);
    expect(replayedAuthorization.state).toBe("resume_authorized");

    const completed = completeDevelopmentExecutionResume(
      contextA,
      created.id,
      {
        operationId: "resume-complete-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:03:00.000Z",
      },
      database,
    );
    expect(completed.state).toBe("resume_completed");
    expect(database.executions.list(contextB)).toHaveLength(0);
  });

  it("blocks execution resumption when the injected authorization verifier denies it", () => {
    const database = createDevelopmentDatabase();
    const created = createDevelopmentExecution(contextA, executionCommand(), database);
    startDevelopmentExecution(
      contextA,
      created.id,
      {
        operationId: "start-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:01.000Z",
      },
      database,
    );
    recordDevelopmentExecutionOutcome(
      contextA,
      created.id,
      {
        operationId: "uncertain-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:00:02.000Z",
      },
      "pending_reconciliation",
      database,
    );
    reconcileDevelopmentExecution(
      contextA,
      created.id,
      {
        operationId: "reconcile-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T10:01:00.000Z",
        evidenceReference: "evidence-1",
      },
      "partial",
      database,
    );

    expect(() =>
      authorizeDevelopmentExecutionResume(
        contextA,
        created.id,
        {
          operationId: "resume-denied",
          correlationId: "correlation-1",
          occurredAt: "2026-12-06T10:02:00.000Z",
          actorId: "fictional-actor-1",
          authorizationReference: "unapproved-reference",
          reason: "Retomada não autorizada",
        },
        { isAuthorized: () => false },
        database,
      ),
    ).toThrow("Execution resumption is not authorized for this Tenant and operation.");
    expect(database.executions.findById(created.id, contextA)?.state).toBe("reconciled");
  });

  it("rejects execution replay when the original creation timestamp changes", () => {
    const database = createDevelopmentDatabase();
    createDevelopmentExecution(contextA, executionCommand(), database);

    expect(() =>
      createDevelopmentExecution(
        contextA,
        { ...executionCommand(), occurredAt: "2026-12-06T10:00:01.000Z" },
        database,
      ),
    ).toThrow("An execution operation ID cannot be reused with different data.");
  });

  it("fails closed when a Tenant attempts to update another Tenant's stock record", () => {
    const database = createDevelopmentDatabase();
    const created = createDevelopmentReservation(contextA, reservationCommand(), database);

    expect(() =>
      fulfillDevelopmentReservation(
        contextB,
        created.id,
        {
          operationId: "foreign-fulfill",
          correlationId: "correlation-1",
          occurredAt: "2026-12-06T10:01:00.000Z",
          lineId: "line-1",
          quantity: 1,
        },
        database,
      ),
    ).toThrow("Reservation was not found in the active Tenant.");
  });
});
