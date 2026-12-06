/**
 * Pure execution-state transitions only. Identity, authorization, alçadas,
 * persistence, scheduling, and retry policy remain external and are not
 * implemented by this module.
 */
import type { TenantId } from "@/domain/tenant/tenant";

export type ExecutionState =
  | "not_started"
  | "processing"
  | "completed"
  | "partially_completed"
  | "rejected"
  | "failed_no_effect"
  | "pending_reconciliation"
  | "reconciled"
  | "resume_authorized"
  | "resume_completed";

export type ReconciledEffect = "none" | "partial" | "complete";

export interface ExecutionEvent {
  readonly operationId: string;
  readonly correlationId: string;
  readonly from: ExecutionState;
  readonly to: ExecutionState;
  readonly occurredAt: string;
  readonly actorId: string | null;
  readonly authorizationReference: string | null;
  readonly evidenceReference: string | null;
  readonly reason: string | null;
}

export interface ExecutionRecord {
  readonly id: string;
  readonly tenantId: TenantId;
  readonly operationId: string;
  readonly correlationId: string;
  readonly commandReference: string;
  readonly createdAt: string;
  readonly state: ExecutionState;
  readonly reconciledEffect: ReconciledEffect | null;
  readonly events: readonly ExecutionEvent[];
}

export interface CreateExecutionCommand {
  readonly id: string;
  readonly tenantId: TenantId;
  readonly operationId: string;
  readonly correlationId: string;
  readonly commandReference: string;
  readonly occurredAt: string;
}

export function createExecution(command: CreateExecutionCommand): ExecutionRecord {
  requireText(command.id, "Execution ID");
  requireText(command.operationId, "Operation ID");
  requireText(command.correlationId, "Correlation ID");
  requireText(command.commandReference, "Command reference");
  requireTimestamp(command.occurredAt);

  if (!command.tenantId) {
    throw new Error("Tenant is required.");
  }

  return Object.freeze({
    id: command.id,
    tenantId: command.tenantId,
    operationId: command.operationId,
    correlationId: command.correlationId,
    commandReference: command.commandReference,
    createdAt: command.occurredAt,
    state: "not_started",
    reconciledEffect: null,
    events: Object.freeze([]),
  });
}

export function startExecution(
  record: ExecutionRecord,
  event: Omit<
    ExecutionEvent,
    "from" | "to" | "actorId" | "authorizationReference" | "evidenceReference" | "reason"
  >,
): ExecutionRecord {
  return transition(record, event, "processing", {
    actorId: null,
    authorizationReference: null,
    evidenceReference: null,
    reason: null,
  });
}

export function recordExecutionOutcome(
  record: ExecutionRecord,
  event: Omit<
    ExecutionEvent,
    "from" | "to" | "actorId" | "authorizationReference" | "evidenceReference" | "reason"
  >,
  outcome:
    | "completed"
    | "partially_completed"
    | "rejected"
    | "failed_no_effect"
    | "pending_reconciliation",
): ExecutionRecord {
  return transition(record, event, outcome, {
    actorId: null,
    authorizationReference: null,
    evidenceReference: null,
    reason: null,
  });
}

export function reconcileExecution(
  record: ExecutionRecord,
  event: Omit<ExecutionEvent, "from" | "to" | "actorId" | "authorizationReference" | "reason">,
  effect: ReconciledEffect,
): ExecutionRecord {
  requireText(event.evidenceReference, "Reconciliation evidence reference");
  const isReplay = record.events.some((item) => item.operationId === event.operationId);
  if (!isReplay && record.state !== "pending_reconciliation") {
    throw new Error("Only an execution pending reconciliation can be reconciled.");
  }

  const next = transition(record, event, "reconciled", {
    actorId: null,
    authorizationReference: null,
    evidenceReference: event.evidenceReference,
    reason: null,
  });

  if (next === record && record.reconciledEffect !== effect) {
    throw new Error("A reconciliation operation cannot be replayed with a different result.");
  }

  return Object.freeze({ ...next, reconciledEffect: effect });
}

/**
 * Consumes an authorization reference issued by an external, approved
 * authorization service. This domain function does not authenticate users,
 * validate permissions, assign profiles, resolve alçadas, or authorize itself.
 */
export function authorizeExecutionResume(
  record: ExecutionRecord,
  event: Omit<ExecutionEvent, "from" | "to" | "evidenceReference">,
): ExecutionRecord {
  const isReplay = record.events.some((item) => item.operationId === event.operationId);
  if (!isReplay && record.state !== "reconciled") {
    throw new Error("Execution must be reconciled before human resumption.");
  }
  if (record.reconciledEffect === "complete") {
    throw new Error("A fully completed operation cannot be resumed.");
  }
  requireText(event.actorId ?? "", "Human actor ID");
  requireText(event.authorizationReference ?? "", "Authorization reference");
  requireText(event.reason ?? "", "Resumption reason");

  return transition(record, event, "resume_authorized", {
    actorId: event.actorId,
    authorizationReference: event.authorizationReference,
    evidenceReference: null,
    reason: event.reason,
  });
}

export function completeExecutionResume(
  record: ExecutionRecord,
  event: Omit<
    ExecutionEvent,
    "from" | "to" | "actorId" | "authorizationReference" | "evidenceReference" | "reason"
  >,
): ExecutionRecord {
  return transition(record, event, "resume_completed", {
    actorId: null,
    authorizationReference: null,
    evidenceReference: null,
    reason: null,
  });
}

type ExecutionEventMetadata = Pick<ExecutionEvent, "operationId" | "correlationId" | "occurredAt">;

function transition(
  record: ExecutionRecord,
  event: ExecutionEventMetadata,
  nextState: ExecutionState,
  details: Pick<
    ExecutionEvent,
    "actorId" | "authorizationReference" | "evidenceReference" | "reason"
  >,
): ExecutionRecord {
  requireText(event.operationId, "Event operation ID");
  requireText(event.correlationId, "Correlation ID");
  requireTimestamp(event.occurredAt);

  if (event.correlationId !== record.correlationId) {
    throw new Error("Execution correlation cannot change during recovery.");
  }

  const priorEvent = record.events.find((item) => item.operationId === event.operationId);
  if (priorEvent) {
    if (
      priorEvent.to !== nextState ||
      priorEvent.correlationId !== event.correlationId ||
      priorEvent.occurredAt !== event.occurredAt ||
      priorEvent.actorId !== details.actorId ||
      priorEvent.authorizationReference !== details.authorizationReference ||
      priorEvent.evidenceReference !== details.evidenceReference ||
      priorEvent.reason !== details.reason
    ) {
      throw new Error("An execution event ID cannot be reused for a different transition.");
    }
    return record;
  }

  const allowed = allowedTransitions[record.state];
  if (!allowed.includes(nextState)) {
    throw new Error(`Invalid execution transition: ${record.state} -> ${nextState}.`);
  }

  const nextEvent: ExecutionEvent = Object.freeze({
    ...event,
    ...details,
    from: record.state,
    to: nextState,
  });

  return Object.freeze({
    ...record,
    state: nextState,
    events: Object.freeze([...record.events, nextEvent]),
  });
}

const allowedTransitions: Record<ExecutionState, readonly ExecutionState[]> = {
  not_started: ["processing"],
  processing: [
    "completed",
    "partially_completed",
    "rejected",
    "failed_no_effect",
    "pending_reconciliation",
  ],
  completed: [],
  partially_completed: ["pending_reconciliation"],
  rejected: [],
  failed_no_effect: ["pending_reconciliation"],
  pending_reconciliation: ["reconciled"],
  reconciled: ["resume_authorized"],
  resume_authorized: ["resume_completed"],
  resume_completed: [],
};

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
