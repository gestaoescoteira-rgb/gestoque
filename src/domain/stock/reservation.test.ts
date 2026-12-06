import { describe, expect, it } from "vitest";

import { createTenantId } from "@/domain/tenant/tenant";

import {
  createReservation,
  fulfillReservation,
  releaseReservation,
  replayReservation,
  type CreateReservationCommand,
} from "./reservation";

const tenantId = createTenantId("tenant-a");

function command(overrides: Partial<CreateReservationCommand> = {}): CreateReservationCommand {
  return {
    id: "reservation-1",
    tenantId,
    orderId: "order-1",
    operationId: "operation-1",
    correlationId: "correlation-1",
    occurredAt: "2026-12-06T12:00:00.000Z",
    lines: [
      {
        lineId: "line-1",
        productVariantId: "variant-1",
        locationId: "location-1",
        lotId: null,
        requestedQuantity: 5,
        availableQuantity: 5,
      },
    ],
    ...overrides,
  };
}

function activeReservation() {
  return createReservation(command());
}

describe("reservation domain", () => {
  it("reserves an eligible quantity for the requested order and variation", () => {
    const reservation = createReservation(command());

    expect(reservation.status).toBe("active");
    expect(reservation.orderId).toBe("order-1");
    expect(reservation.lines[0]?.allocatedQuantity).toBe(5);
    expect(reservation.events[0]?.type).toBe("reserved");
  });

  it("replays the same operation without creating another allocation", () => {
    const reservation = activeReservation();

    expect(replayReservation(reservation, command())).toBe(reservation);
    expect(reservation.events).toHaveLength(1);
  });

  it("replays the same request when the availability projection has changed", () => {
    const reservation = activeReservation();
    const refreshedAvailability = command({
      lines: [
        {
          lineId: "line-1",
          productVariantId: "variant-1",
          locationId: "location-1",
          lotId: null,
          requestedQuantity: 5,
          availableQuantity: 1,
        },
      ],
    });

    expect(replayReservation(reservation, refreshedAvailability)).toBe(reservation);
  });

  it("rejects replay from a different Tenant even when the operation ID matches", () => {
    const reservation = activeReservation();
    const otherTenantCommand = command({
      tenantId: createTenantId("tenant-b"),
    });

    expect(() => replayReservation(reservation, otherTenantCommand)).toThrow(
      "The reservation does not match the original Tenant and operation.",
    );
  });

  it("rejects reuse of an operation ID with a different request", () => {
    const reservation = activeReservation();
    const changed = command({
      lines: [
        {
          lineId: "line-1",
          productVariantId: "variant-1",
          locationId: "location-1",
          lotId: null,
          requestedQuantity: 8,
          availableQuantity: 8,
        },
      ],
    });

    expect(() => replayReservation(reservation, changed)).toThrow(
      "An operation ID cannot be reused with a different reservation request.",
    );
  });

  it("rejects replay that changes the original correlation", () => {
    const reservation = activeReservation();

    expect(() =>
      replayReservation(
        reservation,
        command({ correlationId: "different-correlation" }),
      ),
    ).toThrow("The reservation does not match the original Tenant and operation.");
  });

  it("preserves partial allocation and the unallocated remainder", () => {
    const reservation = createReservation(
      command({
        lines: [
          {
            lineId: "line-1",
            productVariantId: "variant-1",
            locationId: "location-1",
            lotId: null,
            requestedQuantity: 5,
            availableQuantity: 2,
          },
        ],
      }),
    );

    expect(reservation.lines[0]?.requestedQuantity).toBe(5);
    expect(reservation.lines[0]?.allocatedQuantity).toBe(2);
  });

  it("does not allocate the same stock position twice across duplicate order lines", () => {
    const reservation = createReservation(
      command({
        lines: [
          {
            lineId: "line-1",
            productVariantId: "variant-1",
            locationId: "location-1",
            lotId: null,
            requestedQuantity: 4,
            availableQuantity: 5,
          },
          {
            lineId: "line-2",
            productVariantId: "variant-1",
            locationId: "location-1",
            lotId: null,
            requestedQuantity: 4,
            availableQuantity: 5,
          },
        ],
      }),
    );

    expect(reservation.lines.map((line) => line.allocatedQuantity)).toEqual([4, 1]);
    expect(reservation.lines.reduce((total, line) => total + line.allocatedQuantity, 0)).toBe(5);
  });

  it("rejects inconsistent availability for the same stock position", () => {
    expect(() =>
      createReservation(
        command({
          lines: [
            {
              lineId: "line-1",
              productVariantId: "variant-1",
              locationId: "location-1",
              lotId: null,
              requestedQuantity: 2,
              availableQuantity: 5,
            },
            {
              lineId: "line-2",
              productVariantId: "variant-1",
              locationId: "location-1",
              lotId: null,
              requestedQuantity: 2,
              availableQuantity: 4,
            },
          ],
        }),
      ),
    ).toThrow("A shared stock position must use one consistent availability value.");
  });

  it("fulfills reserved quantity without exceeding the allocation", () => {
    const fulfilled = fulfillReservation(activeReservation(), {
      operationId: "delivery-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T13:00:00.000Z",
      lineId: "line-1",
      quantity: 5,
    });

    expect(fulfilled.status).toBe("fulfilled");
    expect(fulfilled.lines[0]?.fulfilledQuantity).toBe(5);
  });

  it("releases a reservation only through an explicit transition", () => {
    const released = releaseReservation(activeReservation(), {
      operationId: "release-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T13:00:00.000Z",
      lineId: "line-1",
      quantity: 5,
    });

    expect(released.status).toBe("released");
    expect(released.lines[0]?.releasedQuantity).toBe(5);
  });

  it("rejects replay of a transition with a different line or timestamp", () => {
    const reservation = activeReservation();
    const first = releaseReservation(reservation, {
      operationId: "release-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T13:00:00.000Z",
      lineId: "line-1",
      quantity: 1,
    });

    expect(() =>
      releaseReservation(first, {
        operationId: "release-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T13:00:00.000Z",
        lineId: "another-line",
        quantity: 1,
      }),
    ).toThrow("An operation ID cannot be reused with a different reservation transition.");
  });

  it("keeps fulfillment and formal release as distinct terminal outcomes", () => {
    const partlyFulfilled = fulfillReservation(activeReservation(), {
      operationId: "delivery-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T13:00:00.000Z",
      lineId: "line-1",
      quantity: 2,
    });
    const closed = releaseReservation(partlyFulfilled, {
      operationId: "release-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T14:00:00.000Z",
      lineId: "line-1",
      quantity: 3,
    });

    expect(closed.status).toBe("closed");
    expect(closed.lines[0]?.fulfilledQuantity).toBe(2);
    expect(closed.lines[0]?.releasedQuantity).toBe(3);
  });

  it("does not allow reservation lifecycle events to change correlation", () => {
    expect(() =>
      releaseReservation(activeReservation(), {
        operationId: "release-1",
        correlationId: "different-correlation",
        occurredAt: "2026-12-06T13:00:00.000Z",
        lineId: "line-1",
        quantity: 1,
      }),
    ).toThrow("Reservation correlation cannot change during its lifecycle.");
  });

  it("does not release or fulfill more than the remaining quantity", () => {
    expect(() =>
      releaseReservation(activeReservation(), {
        operationId: "release-1",
        correlationId: "correlation-1",
        occurredAt: "2026-12-06T13:00:00.000Z",
        lineId: "line-1",
        quantity: 6,
      }),
    ).toThrow("The transition quantity exceeds the remaining reserved quantity.");
  });

  it("replays a known transition without duplicating its effect", () => {
    const reservation = activeReservation();
    const transition = {
      operationId: "release-1",
      correlationId: "correlation-1",
      occurredAt: "2026-12-06T13:00:00.000Z",
      lineId: "line-1",
      quantity: 2,
    };
    const released = releaseReservation(reservation, transition);

    expect(releaseReservation(released, transition)).toBe(released);
    expect(released.lines[0]?.releasedQuantity).toBe(2);
    expect(released.events).toHaveLength(2);
  });

  it("does not define or apply an implicit expiration", () => {
    const reservation = activeReservation();

    expect(reservation.status).toBe("active");
    expect("expiresAt" in reservation).toBe(false);
    expect(reservation.lines[0]?.releasedQuantity).toBe(0);
  });

  it("rejects a reservation when no quantity is available", () => {
    expect(() =>
      createReservation(
        command({
          lines: [
            {
              lineId: "line-1",
              productVariantId: "variant-1",
              locationId: "location-1",
              lotId: null,
              requestedQuantity: 5,
              availableQuantity: 0,
            },
          ],
        }),
      ),
    ).toThrow("No stock is available to reserve.");
  });
});
