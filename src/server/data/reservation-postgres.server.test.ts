import { describe, expect, it } from "vitest";
import { createReservation, releaseReservation } from "@/domain/stock/reservation";
import { createTenantContext, createTenantId } from "@/domain/tenant/tenant";
import { withPostgresTransaction } from "./postgres-transaction.server";
import { releaseReservedStock } from "./stock-balance-postgres.server";
import {
  OperationAuthorizationDenied,
  requireOperationAuthorization,
} from "../services/operation-authorization.server";
import {
  insertReservation,
  persistReservationTransition,
  readLockedReservation,
  reconstructReservation,
} from "./reservation-postgres.server";

const connectionString = process.env["CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE"];
const tenantId = createTenantId("r11-persistence-test");
const context = createTenantContext(tenantId);
const reservationCommand = {
  id: "reservation-1",
  tenantId,
  orderId: "order-1",
  operationId: "operation-1",
  correlationId: "correlation-1",
  occurredAt: "2026-12-07T00:00:00Z",
  lines: [
    {
      lineId: "line-1",
      productVariantId: "variant-1",
      locationId: null,
      lotId: null,
      requestedQuantity: 2,
      availableQuantity: 3,
    },
  ],
};
const reservation = createReservation(reservationCommand);

describe.skipIf(!connectionString || process.env.CI !== "true")(
  "reservation PostgreSQL persistence",
  () => {
    it("persists all three records and rolls back the test transaction", async () => {
      const env = { HYPERDRIVE: { connectionString: connectionString! } };
      await expect(
        withPostgresTransaction(env, async (client) => {
          await insertReservation(client, context, reservation);
          for (const table of [
            "stock_reservations",
            "stock_reservation_lines",
            "stock_reservation_events",
          ]) {
            const result = await client.query(
              `SELECT count(*)::int AS count FROM gestoque_stock.${table} WHERE tenant_id = $1`,
              [tenantId],
            );
            expect(result.rows[0].count).toBe(1);
          }
          throw new Error("intentional test rollback");
        }),
      ).rejects.toThrow("intentional test rollback");
      await withPostgresTransaction(env, async (client) => {
        const result = await client.query(
          "SELECT count(*)::int AS count FROM gestoque_stock.stock_reservations WHERE tenant_id = $1",
          [tenantId],
        );
        expect(result.rows[0].count).toBe(0);
      });
    });
  },
);

describe.skipIf(!connectionString || process.env.CI !== "true")(
  "reservation recovery and tenant isolation",
  () => {
    it("recovers only the owning tenant's reservation and history", async () => {
      const env = { HYPERDRIVE: { connectionString: connectionString! } };
      const other = createTenantContext(createTenantId("r11-other-tenant"));
      await expect(
        withPostgresTransaction(env, async (client) => {
          await insertReservation(client, context, reservation);
          const result = await readLockedReservation(client, context, reservation.id);
          expect(result?.header.id).toBe(reservation.id);
          expect(result?.lines).toHaveLength(1);
          expect(result?.lines[0].allocated_quantity).toBe("2");
          expect(result?.events).toHaveLength(1);
          expect(result?.events[0].operation_id).toBe(reservation.requestOperationId);
          expect(result).not.toBeNull();
          const rebuilt = reconstructReservation(context, result!);
          expect(rebuilt).toMatchObject({
            ...reservation,
            createdAt: new Date(reservation.createdAt).toISOString(),
            updatedAt: new Date(reservation.updatedAt).toISOString(),
            events: reservation.events.map((event) => ({
              ...event,
              occurredAt: new Date(event.occurredAt).toISOString(),
            })),
          });
          expect(await readLockedReservation(client, other, reservation.id)).toBeNull();
          throw new Error("intentional recovery rollback");
        }),
      ).rejects.toThrow("intentional recovery rollback");
    });
  },
);

describe.skipIf(!connectionString || process.env.CI !== "true")(
  "reservation transition persistence",
  () => {
    it("keeps M5-D12 closed for a stored reservation event and independent human requests", async () => {
      const env = { HYPERDRIVE: { connectionString: connectionString! } };
      await expect(
        withPostgresTransaction(env, async (client) => {
          await insertReservation(client, context, reservation);
          const stored = await readLockedReservation(client, context, reservation.id);
          expect(stored?.events[0].event_type).toBe("reserved");
          for (const request of [
            { mode: "automatic", event: stored?.events[0] },
            { mode: "independent", profile: "responsavel_estoque" },
          ]) {
            expect(() =>
              requireOperationAuthorization({
                operation: "M5-D12",
                tenantId,
                reservationId: reservation.id,
                lineId: "line-1",
                quantity: 1,
                organizationalScope: "E3",
                dataScope: "S2",
                ...request,
              }),
            ).toThrow(OperationAuthorizationDenied);
          }
          expect(await readLockedReservation(client, context, reservation.id)).toEqual(stored);
          throw new Error("discard denied release fixture");
        }),
      ).rejects.toThrow("discard denied release fixture");
    });

    it("rolls back a partial release across reservation, balance and both histories", async () => {
      // Exercise the internal persistence ports only. No business authorization is assumed.
      const env = { HYPERDRIVE: { connectionString: connectionString! } };
      const locationId = "release-location";
      const command = {
        operationId: "partial-release",
        actorId: "ci-persistence-only",
        authorizationReference: "ci-unverified-reference",
        correlationId: reservation.correlationId,
        occurredAt: "2026-12-07T00:01:00Z",
        lineId: "line-1",
        quantity: 1,
        productVariantId: "variant-1",
        locationId,
      };
      await expect(
        withPostgresTransaction(env, async (client) => {
          const fixture = createReservation({
            ...reservationCommand,
            lines: reservationCommand.lines.map((line) => ({ ...line, locationId })),
          });
          await insertReservation(client, context, fixture);
          await client.query(
            `INSERT INTO gestoque_stock.stock_balances
           (tenant_id, product_variant_id, location_id, physical_quantity, reserved_quantity, updated_at)
           VALUES ($1,$2,$3,3,2,now())`,
            [tenantId, command.productVariantId, locationId],
          );
          const before = await readLockedReservation(client, context, fixture.id);
          if (!before) throw new Error("missing reservation");
          const current = reconstructReservation(context, before);
          const next = releaseReservation(current, command);
          await persistReservationTransition(client, context, current, next);
          expect(await releaseReservedStock(client, context, command)).toMatchObject({
            physicalQuantity: "3",
            reservedQuantity: "1",
            availableQuantity: "2",
          });
          const after = await readLockedReservation(client, context, fixture.id);
          expect(after?.header.status).toBe("active");
          expect(after?.lines[0]).toMatchObject({
            allocated_quantity: "2",
            released_quantity: "1",
            fulfilled_quantity: "0",
          });
          expect(after?.events[1]).toMatchObject({ event_type: "released", quantity: "1" });
          const history = await client.query(
            "SELECT event_type FROM gestoque_stock.stock_balance_events WHERE tenant_id=$1 AND operation_id=$2",
            [tenantId, command.operationId],
          );
          expect(history.rows).toEqual([{ event_type: "released" }]);
          throw new Error("failure after partial release");
        }),
      ).rejects.toThrow("failure after partial release");
      await withPostgresTransaction(env, async (client) => {
        for (const table of [
          "stock_reservations",
          "stock_reservation_lines",
          "stock_reservation_events",
          "stock_balances",
          "stock_balance_events",
        ]) {
          const result = await client.query(
            `SELECT 1 FROM gestoque_stock.${table} WHERE tenant_id=$1`,
            [tenantId],
          );
          expect(result.rowCount).toBe(0);
        }
      });
    });

    it("updates the line and appends history atomically", async () => {
      const env = { HYPERDRIVE: { connectionString: connectionString! } };
      await expect(
        withPostgresTransaction(env, async (client) => {
          await insertReservation(client, context, reservation);
          await readLockedReservation(client, context, reservation.id);
          const next = releaseReservation(reservation, {
            operationId: "release-1",
            correlationId: reservation.correlationId,
            occurredAt: "2026-12-07T00:01:00Z",
            lineId: "line-1",
            quantity: 2,
          });
          await persistReservationTransition(client, context, reservation, next);
          const result = await readLockedReservation(client, context, reservation.id);
          expect(result?.header.status).toBe("released");
          expect(result?.lines[0].released_quantity).toBe("2");
          expect(result?.events).toHaveLength(2);
          expect(result?.events[1].operation_id).toBe("release-1");
          throw new Error("intentional transition rollback");
        }),
      ).rejects.toThrow("intentional transition rollback");
      await withPostgresTransaction(env, async (client) => {
        expect(await readLockedReservation(client, context, reservation.id)).toBeNull();
      });
    });
  },
);
