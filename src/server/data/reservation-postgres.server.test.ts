import { describe, expect, it } from "vitest";
import { createReservation } from "@/domain/stock/reservation";
import { createTenantContext, createTenantId } from "@/domain/tenant/tenant";
import { withPostgresTransaction } from "./postgres-transaction.server";
import { insertReservation } from "./reservation-postgres.server";

const connectionString = process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE;
const tenantId = createTenantId("r11-persistence-test");
const context = createTenantContext(tenantId);
const reservation = createReservation({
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
});

describe.skipIf(!connectionString)("reservation PostgreSQL persistence", () => {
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
});
