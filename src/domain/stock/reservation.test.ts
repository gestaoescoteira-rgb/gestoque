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
