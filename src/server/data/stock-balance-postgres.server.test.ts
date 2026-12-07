import { describe, expect, it } from "vitest";
import { createTenantContext, createTenantId } from "@/domain/tenant/tenant";
import { withPostgresTransaction } from "./postgres-transaction.server";
import { reserveApprovedStockItem } from "./stock-balance-postgres.server";

const connectionString = process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE;

describe.skipIf(!connectionString || process.env.CI !== "true")(
  "PostgreSQL stock balance reservation",
  () => {
    it("serializes competing approvals and never reserves more than physical stock", async () => {
      const env = { HYPERDRIVE: { connectionString: connectionString! } };
      const tenantId = createTenantId("r11-stock-balance-concurrency");
      const context = createTenantContext(tenantId);
      const productVariantId = "variant-concurrent-1";
      const locationId = "location-concurrent-1";
      const lotId = "";
      await withPostgresTransaction(env, async (client) => {
        await client.query(
          `INSERT INTO gestoque_stock.stock_balances
            (tenant_id, product_variant_id, location_id, lot_id,
             physical_quantity, reserved_quantity, updated_at)
           VALUES ($1,$2,$3,$4,5,0,NOW())`,
          [tenantId, productVariantId, locationId, lotId],
        );
      });

      const reserve = (operationId: string) =>
        withPostgresTransaction(env, (client) =>
          reserveApprovedStockItem(client, context, {
            operationId,
            correlationId: `correlation-${operationId}`,
            productVariantId,
            locationId,
            quantity: 4,
            occurredAt: "2026-12-07T00:00:00.000Z",
          }),
        );

      try {
        const outcomes = await Promise.allSettled([reserve("approval-a"), reserve("approval-b")]);
        expect(outcomes.filter((outcome) => outcome.status === "fulfilled")).toHaveLength(1);
        expect(outcomes.filter((outcome) => outcome.status === "rejected")).toHaveLength(1);
        await withPostgresTransaction(env, async (client) => {
          const result = await client.query(
            `SELECT physical_quantity::text, reserved_quantity::text,
                    (physical_quantity - reserved_quantity)::text AS available_quantity
               FROM gestoque_stock.stock_balances
              WHERE tenant_id = $1 AND product_variant_id = $2 AND location_id = $3 AND lot_id = $4`,
            [tenantId, productVariantId, locationId, lotId],
          );
          expect(result.rows[0]).toMatchObject({
            physical_quantity: "5",
            reserved_quantity: "4",
            available_quantity: "1",
          });
          const events = await client.query(
            "SELECT count(*)::int AS count FROM gestoque_stock.stock_balance_events WHERE tenant_id = $1",
            [tenantId],
          );
          expect(events.rows[0].count).toBe(1);
        });
      } finally {
        await withPostgresTransaction(env, async (client) => {
          await client.query(
            "DELETE FROM gestoque_stock.stock_balance_events WHERE tenant_id = $1",
            [tenantId],
          );
          await client.query(
            "DELETE FROM gestoque_stock.stock_balances WHERE tenant_id = $1",
            [tenantId],
          );
        });
      }
    });
  },
);
