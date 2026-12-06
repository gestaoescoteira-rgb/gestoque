/**
 * Pure reservation rules only. Authorization, inventory availability reads,
 * persistence, and atomic concurrency control are external application ports.
 * This module is not a production reservation endpoint.
 */
import type { TenantId } from "@/domain/tenant/tenant";

export interface ReservationLineRequest {
  readonly lineId: string;
  readonly productVariantId: string;
  readonly locationId: string | null;
  readonly lotId: string | null;
  readonly requestedQuantity: number;
  readonly availableQuantity: number;
}

export interface ReservationLine {
  readonly lineId: string;
  readonly productVariantId: string;
  readonly locationId: string | null;
  readonly lotId: string | null;
  readonly requestedQuantity: number;
  readonly allocatedQuantity: number;
  readonly fulfilledQuantity: number;
  readonly releasedQuantity: number;
}

export type ReservationEventType = "reserved" | "fulfilled" | "released";

export interface ReservationEvent {
  readonly operationId: string;
  readonly correlationId: string;
  readonly lineId: string | null;
  readonly type: ReservationEventType;
  readonly quantity: number;
  readonly occurredAt: string;
}

export interface Reservation {
  readonly id: string;
  readonly tenantId: TenantId;
  readonly orderId: string;
  readonly requestOperationId: string;
  readonly correlationId: string;
  readonly requestFingerprint: string;
  readonly status: "active" | "fulfilled" | "released" | "closed";
  readonly lines: readonly ReservationLine[];
  readonly events: readonly ReservationEvent[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateReservationCommand {
  readonly id: string;
  readonly tenantId: TenantId;
  readonly orderId: string;
  readonly operationId: string;
  readonly correlationId: string;
  readonly occurredAt: string;
  readonly lines: readonly ReservationLineRequest[];
}

export interface ReservationTransitionCommand {
  readonly operationId: string;
  readonly correlationId: string;
  readonly occurredAt: string;
  readonly lineId: string;
  readonly quantity: number;
}

export function createReservation(command: CreateReservationCommand): Reservation {
  requireText(command.id, "Reservation ID");
  requireText(command.orderId, "Order ID");
  requireText(command.operationId, "Operation ID");
  requireText(command.correlationId, "Correlation ID");
  requireTimestamp(command.occurredAt);

  if (!command.tenantId) {
    throw new Error("Tenant is required.");
  }

  if (command.lines.length === 0) {
    throw new Error("At least one reservation line is required.");
  }

  const seenLineIds = new Set<string>();
  const originalAvailability = new Map<string, number>();
  const remainingAvailability = new Map<string, number>();
  const lines = command.lines.map((line): ReservationLine => {
    requireText(line.lineId, "Reservation line ID");
    requireText(line.productVariantId, "Product variation ID");
    requirePositiveQuantity(line.requestedQuantity, "Requested quantity");
    requireNonNegativeQuantity(line.availableQuantity, "Available quantity");

    if (seenLineIds.has(line.lineId)) {
      throw new Error("Reservation line IDs must be unique.");
    }
    seenLineIds.add(line.lineId);

    const stockKey = JSON.stringify([line.productVariantId, line.locationId, line.lotId]);
    const knownAvailability = originalAvailability.get(stockKey);
    if (knownAvailability !== undefined && knownAvailability !== line.availableQuantity) {
      throw new Error("A shared stock position must use one consistent availability value.");
    }
    if (knownAvailability === undefined) {
      originalAvailability.set(stockKey, line.availableQuantity);
      remainingAvailability.set(stockKey, line.availableQuantity);
    }
    const availableForLine = remainingAvailability.get(stockKey) ?? 0;
    const allocatedQuantity = Math.min(line.requestedQuantity, availableForLine);
    remainingAvailability.set(stockKey, availableForLine - allocatedQuantity);

    return Object.freeze({
      lineId: line.lineId,
      productVariantId: line.productVariantId,
      locationId: line.locationId,
      lotId: line.lotId,
      requestedQuantity: line.requestedQuantity,
      allocatedQuantity,
      fulfilledQuantity: 0,
      releasedQuantity: 0,
    });
  });

  if (lines.every((line) => line.allocatedQuantity === 0)) {
    throw new Error("No stock is available to reserve.");
  }

  const fingerprint = fingerprintRequest(command);

  return Object.freeze({
    id: command.id,
    tenantId: command.tenantId,
    orderId: command.orderId,
    requestOperationId: command.operationId,
    correlationId: command.correlationId,
    requestFingerprint: fingerprint,
    status: "active",
    lines: Object.freeze(lines),
    events: Object.freeze([
      Object.freeze({
        operationId: command.operationId,
        correlationId: command.correlationId,
        lineId: null,
        type: "reserved" as const,
        quantity: lines.reduce((total, line) => total + line.allocatedQuantity, 0),
        occurredAt: command.occurredAt,
      }),
    ]),
    createdAt: command.occurredAt,
    updatedAt: command.occurredAt,
  });
}

/**
 * Replays a previously accepted reservation command without allocating again.
 * The caller's repository must enforce uniqueness of (Tenant, operationId)
 * atomically; this pure function does not provide a concurrency boundary.
 */
export function replayReservation(
  existing: Reservation,
  command: CreateReservationCommand,
): Reservation {
  if (
    existing.tenantId !== command.tenantId ||
    existing.requestOperationId !== command.operationId ||
    existing.correlationId !== command.correlationId
  ) {
    throw new Error("The reservation does not match the original Tenant and operation.");
  }

  if (existing.requestFingerprint !== fingerprintRequest(command)) {
    throw new Error("An operation ID cannot be reused with a different reservation request.");
  }

  return existing;
}

export function fulfillReservation(
  reservation: Reservation,
  command: ReservationTransitionCommand,
): Reservation {
  return transitionReservation(reservation, command, "fulfilled");
}

export function releaseReservation(
  reservation: Reservation,
  command: ReservationTransitionCommand,
): Reservation {
  return transitionReservation(reservation, command, "released");
}

function transitionReservation(
  reservation: Reservation,
  command: ReservationTransitionCommand,
  type: "fulfilled" | "released",
): Reservation {
  requireText(command.operationId, "Operation ID");
  requireText(command.correlationId, "Correlation ID");
  requireTimestamp(command.occurredAt);
  requirePositiveQuantity(command.quantity, "Transition quantity");

  const priorEvent = reservation.events.find((event) => event.operationId === command.operationId);
  if (priorEvent) {
    if (
      priorEvent.type !== type ||
      priorEvent.lineId !== command.lineId ||
      priorEvent.quantity !== command.quantity ||
      priorEvent.correlationId !== command.correlationId ||
      priorEvent.occurredAt !== command.occurredAt
    ) {
      throw new Error("An operation ID cannot be reused with a different reservation transition.");
    }
    return reservation;
  }

  if (command.correlationId !== reservation.correlationId) {
    throw new Error("Reservation correlation cannot change during its lifecycle.");
  }

  if (reservation.status !== "active") {
    throw new Error("Only an active reservation can be transitioned.");
  }

  const lineIndex = reservation.lines.findIndex((line) => line.lineId === command.lineId);
  if (lineIndex < 0) {
    throw new Error("Reservation line was not found.");
  }

  const currentLine = reservation.lines[lineIndex];
  if (!currentLine) {
    throw new Error("Reservation line was not found.");
  }

  const remainingQuantity =
    currentLine.allocatedQuantity - currentLine.fulfilledQuantity - currentLine.releasedQuantity;
  if (command.quantity > remainingQuantity) {
    throw new Error("The transition quantity exceeds the remaining reserved quantity.");
  }

  const lines = reservation.lines.map((line, index) => {
    if (index !== lineIndex) {
      return line;
    }

    return Object.freeze({
      ...line,
      fulfilledQuantity:
        type === "fulfilled" ? line.fulfilledQuantity + command.quantity : line.fulfilledQuantity,
      releasedQuantity:
        type === "released" ? line.releasedQuantity + command.quantity : line.releasedQuantity,
    });
  });

  const hasRemainingQuantity = lines.some(
    (line) => line.allocatedQuantity > line.fulfilledQuantity + line.releasedQuantity,
  );
  const allFulfilled = lines.every((line) => line.fulfilledQuantity === line.allocatedQuantity);
  const allReleased = lines.every((line) => line.releasedQuantity === line.allocatedQuantity);

  return Object.freeze({
    ...reservation,
    status: hasRemainingQuantity
      ? "active"
      : allFulfilled
        ? "fulfilled"
        : allReleased
          ? "released"
          : "closed",
    lines: Object.freeze(lines),
    events: Object.freeze([
      ...reservation.events,
      Object.freeze({
        operationId: command.operationId,
        correlationId: command.correlationId,
        lineId: command.lineId,
        type,
        quantity: command.quantity,
        occurredAt: command.occurredAt,
      }),
    ]),
    updatedAt: command.occurredAt,
  });
}

function fingerprintRequest(command: CreateReservationCommand): string {
  const normalizedLines = [...command.lines]
    .map((line) => ({
      lineId: line.lineId,
      productVariantId: line.productVariantId,
      locationId: line.locationId,
      lotId: line.lotId,
      requestedQuantity: line.requestedQuantity,
    }))
    .sort((left, right) => left.lineId.localeCompare(right.lineId));

  return JSON.stringify({
    tenantId: command.tenantId,
    orderId: command.orderId,
    operationId: command.operationId,
    lines: normalizedLines,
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

function requirePositiveQuantity(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive safe integer.`);
  }
}

function requireNonNegativeQuantity(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${label} must be a non-negative safe integer.`);
  }
}
