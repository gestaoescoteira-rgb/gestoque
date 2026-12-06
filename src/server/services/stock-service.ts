/**
 * Development-only application services connecting M5 stock domain rules to
 * Tenant-scoped fictional storage. This layer does not authenticate actors,
 * grant permissions, resolve alçadas, provide durable persistence, or provide
 * cross-process transaction/concurrency guarantees.
 */
import {
  createReservation,
  fulfillReservation,
  releaseReservation,
  replayReservation,
  type CreateReservationCommand,
  type Reservation,
  type ReservationTransitionCommand,
} from "@/domain/stock/reservation";
import {
  openInventoryCut,
  recordInventoryCount,
  recordMovementAfterCut,
  reconcileInventoryCut,
  type InventoryCount,
  type InventoryCut,
  type InventoryMovementAfterCut,
  type InventoryReconciliationEvidence,
  type OpenInventoryCutCommand,
} from "@/domain/stock/inventory-cut";
import {
  authorizeExecutionResume,
  completeExecutionResume,
  createExecution,
  reconcileExecution,
  recordExecutionOutcome,
  startExecution,
  type CreateExecutionCommand,
  type ExecutionEvent,
  type ExecutionRecord,
  type ExecutionState,
  type ReconciledEffect,
} from "@/domain/stock/execution-recovery";
import { requireTenantContext, type TenantContext } from "@/domain/tenant/tenant";

import { developmentDatabase, type DevelopmentDatabase } from "../data/development-database";

function requireMatchingTenant(
  context: TenantContext | null | undefined,
  recordTenantId: string,
): TenantContext {
  const activeContext = requireTenantContext(context);
  if (activeContext.tenantId !== recordTenantId) {
    throw new Error("The command Tenant must match the active Tenant context.");
  }
  return activeContext;
}

function requireRecord<T>(record: T | undefined, label: string): T {
  if (!record) {
    throw new Error(`${label} was not found in the active Tenant.`);
  }
  return record;
}

export function createDevelopmentReservation(
  context: TenantContext | null | undefined,
  command: CreateReservationCommand,
  database: DevelopmentDatabase = developmentDatabase,
): Reservation {
  const activeContext = requireMatchingTenant(context, command.tenantId);
  const existing = database.reservations
    .list(activeContext)
    .find((item) => item.requestOperationId === command.operationId);

  if (existing) {
    return replayReservation(existing, command);
  }

  return database.reservations.insert(createReservation(command), activeContext);
}

export function fulfillDevelopmentReservation(
  context: TenantContext | null | undefined,
  reservationId: string,
  command: ReservationTransitionCommand,
  database: DevelopmentDatabase = developmentDatabase,
): Reservation {
  const activeContext = requireTenantContext(context);
  return requireRecord(
    database.reservations.update(reservationId, activeContext, (current) =>
      fulfillReservation(current, command),
    ),
    "Reservation",
  );
}

export function releaseDevelopmentReservation(
  context: TenantContext | null | undefined,
  reservationId: string,
  command: ReservationTransitionCommand,
  database: DevelopmentDatabase = developmentDatabase,
): Reservation {
  const activeContext = requireTenantContext(context);
  return requireRecord(
    database.reservations.update(reservationId, activeContext, (current) =>
      releaseReservation(current, command),
    ),
    "Reservation",
  );
}

export function openDevelopmentInventoryCut(
  context: TenantContext | null | undefined,
  command: OpenInventoryCutCommand,
  database: DevelopmentDatabase = developmentDatabase,
): InventoryCut {
  const activeContext = requireMatchingTenant(context, command.tenantId);
  const existing = database.inventoryCuts
    .list(activeContext)
    .find((item) => item.operationId === command.operationId);

  if (existing) {
    const isSameRequest =
      existing.id === command.id &&
      existing.scopeReference === command.scopeReference &&
      existing.cutAt === command.cutAt &&
      JSON.stringify(existing.snapshot) === JSON.stringify(command.snapshot);
    if (!isSameRequest) {
      throw new Error("An inventory cut operation ID cannot be reused with different data.");
    }
    return existing;
  }

  return database.inventoryCuts.insert(openInventoryCut(command), activeContext);
}

export function recordDevelopmentInventoryMovement(
  context: TenantContext | null | undefined,
  inventoryId: string,
  movement: InventoryMovementAfterCut,
  database: DevelopmentDatabase = developmentDatabase,
): InventoryCut {
  const activeContext = requireMatchingTenant(context, movement.tenantId);
  return requireRecord(
    database.inventoryCuts.update(inventoryId, activeContext, (current) =>
      recordMovementAfterCut(current, movement),
    ),
    "Inventory cut",
  );
}

export function recordDevelopmentInventoryCount(
  context: TenantContext | null | undefined,
  inventoryId: string,
  count: Omit<InventoryCount, "countNumber">,
  database: DevelopmentDatabase = developmentDatabase,
): InventoryCut {
  const activeContext = requireMatchingTenant(context, count.tenantId);
  return requireRecord(
    database.inventoryCuts.update(inventoryId, activeContext, (current) =>
      recordInventoryCount(current, count),
    ),
    "Inventory cut",
  );
}

export function reconcileDevelopmentInventoryCut(
  context: TenantContext | null | undefined,
  inventoryId: string,
  evidence: InventoryReconciliationEvidence,
  database: DevelopmentDatabase = developmentDatabase,
): InventoryCut {
  const activeContext = requireTenantContext(context);
  return requireRecord(
    database.inventoryCuts.update(inventoryId, activeContext, (current) =>
      reconcileInventoryCut(current, evidence),
    ),
    "Inventory cut",
  );
}

export function createDevelopmentExecution(
  context: TenantContext | null | undefined,
  command: CreateExecutionCommand,
  database: DevelopmentDatabase = developmentDatabase,
): ExecutionRecord {
  const activeContext = requireMatchingTenant(context, command.tenantId);
  const existing = database.executions
    .list(activeContext)
    .find((item) => item.operationId === command.operationId);

  if (existing) {
    const isSameRequest =
      existing.id === command.id &&
      existing.correlationId === command.correlationId &&
      existing.commandReference === command.commandReference &&
      existing.createdAt === command.occurredAt;
    if (!isSameRequest) {
      throw new Error("An execution operation ID cannot be reused with different data.");
    }
    return existing;
  }

  return database.executions.insert(createExecution(command), activeContext);
}

type ExecutionTransitionEvent = Omit<
  ExecutionEvent,
  "from" | "to" | "actorId" | "authorizationReference" | "evidenceReference" | "reason"
>;

function updateDevelopmentExecution(
  context: TenantContext | null | undefined,
  executionId: string,
  transition: (current: ExecutionRecord) => ExecutionRecord,
  database: DevelopmentDatabase,
): ExecutionRecord {
  const activeContext = requireTenantContext(context);
  return requireRecord(
    database.executions.update(executionId, activeContext, transition),
    "Execution",
  );
}

export function startDevelopmentExecution(
  context: TenantContext | null | undefined,
  executionId: string,
  event: ExecutionTransitionEvent,
  database: DevelopmentDatabase = developmentDatabase,
): ExecutionRecord {
  return updateDevelopmentExecution(
    context,
    executionId,
    (current) => startExecution(current, event),
    database,
  );
}

export function recordDevelopmentExecutionOutcome(
  context: TenantContext | null | undefined,
  executionId: string,
  event: ExecutionTransitionEvent,
  outcome: Parameters<typeof recordExecutionOutcome>[2],
  database: DevelopmentDatabase = developmentDatabase,
): ExecutionRecord {
  return updateDevelopmentExecution(
    context,
    executionId,
    (current) => recordExecutionOutcome(current, event, outcome),
    database,
  );
}

export function reconcileDevelopmentExecution(
  context: TenantContext | null | undefined,
  executionId: string,
  event: Omit<ExecutionEvent, "from" | "to" | "actorId" | "authorizationReference" | "reason">,
  effect: ReconciledEffect,
  database: DevelopmentDatabase = developmentDatabase,
): ExecutionRecord {
  return updateDevelopmentExecution(
    context,
    executionId,
    (current) => reconcileExecution(current, event, effect),
    database,
  );
}

export interface ExecutionResumeAuthorizationVerifier {
  isAuthorized(input: {
    readonly tenantId: string;
    readonly executionId: string;
    readonly actorId: string;
    readonly authorizationReference: string;
    readonly reason: string;
  }): boolean;
}

export function authorizeDevelopmentExecutionResume(
  context: TenantContext | null | undefined,
  executionId: string,
  event: Omit<ExecutionEvent, "from" | "to" | "evidenceReference">,
  verifier: ExecutionResumeAuthorizationVerifier,
  database: DevelopmentDatabase = developmentDatabase,
): ExecutionRecord {
  const activeContext = requireTenantContext(context);
  if (!event.actorId?.trim() || !event.authorizationReference?.trim() || !event.reason?.trim()) {
    throw new Error("Actor, authorization reference and reason are required for resumption.");
  }

  const current = requireRecord(
    database.executions.findById(executionId, activeContext),
    "Execution",
  );
  const isRecordedReplay = current.events.some((item) => item.operationId === event.operationId);

  if (
    !isRecordedReplay &&
    !verifier.isAuthorized({
      tenantId: activeContext.tenantId,
      executionId,
      actorId: event.actorId,
      authorizationReference: event.authorizationReference,
      reason: event.reason,
    })
  ) {
    throw new Error("Execution resumption is not authorized for this Tenant and operation.");
  }

  return updateDevelopmentExecution(
    activeContext,
    executionId,
    (record) => authorizeExecutionResume(record, event),
    database,
  );
}

export function completeDevelopmentExecutionResume(
  context: TenantContext | null | undefined,
  executionId: string,
  event: ExecutionTransitionEvent,
  database: DevelopmentDatabase = developmentDatabase,
): ExecutionRecord {
  return updateDevelopmentExecution(
    context,
    executionId,
    (current) => completeExecutionResume(current, event),
    database,
  );
}

export type DevelopmentExecutionState = ExecutionState;
