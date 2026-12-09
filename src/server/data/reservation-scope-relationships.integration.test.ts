import { readFileSync } from "node:fs";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { hasPersistedAuthorityInTransaction } from "./operation-authority.server";
import { bindReservationOrderItemInTransaction } from "./reservation-scope-relationships.server";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const tenant = "ci-reservation-relationships";
const resource = { id: "r", lineId: "l", quantity: 5 };
const instance = "11111111-1111-4111-8111-111111111111";
const link = {
  tenantId: tenant,
  reservationId: resource.id,
  lineId: resource.lineId,
  orderId: "o",
  orderItemId: "item",
};

describe("Persisted reservation relationships", () => {
  it.each([
    ["E1", "S1"],
    ["E2", "S2"],
    ["E3", "S1"],
    ["E3", "S2"],
  ])("checks %s/%s against authoritative relationships", async (organizationalScope, dataScope) => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl) {
      throw new Error("Disposable database required");
    }
    const client = new Client({ connectionString: adminUrl });
    await client.connect();
    try {
      await client.query("BEGIN");
      const fixture = readFileSync("db/tests/backend_authority_fixture.sql", "utf8");
      await client.query(
        fixture
          .replaceAll("ci-backend-authority", tenant)
          .replaceAll("'E3','S3'", "'" + organizationalScope + "','" + dataScope + "'"),
      );
      const result = await client.query<{ id: string; identity_id: string; approver_id: string }>(
        `SELECT m.id, m.identity_id, approver.id AS approver_id
         FROM gestoque_stock.tenant_memberships m
         JOIN gestoque_stock.operation_approvals a ON a.tenant_id = m.tenant_id
         JOIN gestoque_stock.tenant_memberships approver
           ON approver.tenant_id = a.tenant_id AND approver.identity_id = a.approver_identity_id
         WHERE m.tenant_id = $1 AND m.id <> approver.id AND a.operation_instance_id = $2`,
        [tenant, instance],
      );
      const actor = result.rows[0];
      if (!actor) throw new Error("Fixture did not establish actor and approver");
      const context = {
        identity: { userId: actor.identity_id },
        membership: { id: actor.id },
        tenantId: tenant,
      } as AuthenticatedTenantContext;
      const policy: OperationPolicy = {
        operation: "CI-CONTEXT",
        profile: "responsavel_estoque",
        organizationalScope,
        dataScope,
      };
      const evaluate = (selectedContext = context) =>
        hasPersistedAuthorityInTransaction(client, selectedContext, policy, instance, resource, []);
      const tenantOnly = organizationalScope === "E3" && dataScope === "S2";
      expect(await evaluate()).toBe(tenantOnly);

      await client.query(
        "INSERT INTO gestoque_stock.scope_groups VALUES ($1, 'group'), ($1, 'other-group')",
        [tenant],
      );
      await client.query(
        "INSERT INTO gestoque_stock.scope_sections VALUES ($1, 'group', 'section'), ($1, 'group', 'other-section')",
        [tenant],
      );
      await client.query(
        `INSERT INTO gestoque_stock.scope_associates VALUES
           ($1, 'associate', $2, 'group', 'section'),
           ($1, 'other-associate', $3, 'group', 'other-section')`,
        [tenant, actor.id, actor.approver_id],
      );
      await client.query("INSERT INTO gestoque_stock.scope_orders VALUES ($1, 'o', $2, $3)", [
        tenant,
        actor.id,
        actor.approver_id,
      ]);
      await client.query(
        `INSERT INTO gestoque_stock.scope_order_items VALUES
           ($1, 'o', 'item', 'associate'), ($1, 'o', 'other-item', 'other-associate')`,
        [tenant],
      );
      expect(await bindReservationOrderItemInTransaction(client, link)).toBe(true);
      expect(await bindReservationOrderItemInTransaction(client, link)).toBe(true);
      expect(
        await bindReservationOrderItemInTransaction(client, { ...link, orderItemId: "other-item" }),
      ).toBe(false);
      // Requesting the order or being the Associate's personal identity is insufficient.
      expect(await evaluate()).toBe(tenantOnly);
      await client.query(
        "UPDATE gestoque_stock.scope_orders SET owner_membership_id = $2 WHERE tenant_id = $1",
        [tenant, actor.id],
      );
      expect(await evaluate()).toBe(organizationalScope === "E3");

      await client.query(
        `INSERT INTO gestoque_stock.scope_associate_relationships
           (tenant_id, membership_id, associate_id, valid_from)
         VALUES ($1, $2, 'other-associate', now())`,
        [tenant, actor.id],
      );
      await client.query(
        `INSERT INTO gestoque_stock.scope_organization_responsibilities
           (tenant_id, membership_id, group_id, section_id, scope_level, valid_from)
         VALUES ($1, $2, 'group', 'other-section', 'section', now()), ($1, $2, 'other-group', NULL, 'group', now())`,
        [tenant, actor.id],
      );
      expect(await evaluate()).toBe(organizationalScope === "E3");

      await client.query(
        `INSERT INTO gestoque_stock.scope_associate_relationships
           (tenant_id, membership_id, associate_id, valid_from)
         VALUES ($1, $2, 'associate', now())`,
        [tenant, actor.id],
      );
      await client.query(
        `INSERT INTO gestoque_stock.scope_organization_responsibilities
           (tenant_id, membership_id, group_id, section_id, scope_level, valid_from)
         VALUES ($1, $2, 'group', 'section', 'section', now())`,
        [tenant, actor.id],
      );
      expect(await evaluate()).toBe(true);
      expect(await evaluate({ ...context, tenantId: "ci-other-tenant" })).toBe(false);

      await client.query("SAVEPOINT relationship_change");
      await client.query(
        `UPDATE gestoque_stock.scope_associate_relationships SET revoked_at = now()
         WHERE tenant_id = $1 AND associate_id = 'associate'`,
        [tenant],
      );
      expect(await evaluate()).toBe(organizationalScope !== "E1");
      await client.query("ROLLBACK TO SAVEPOINT relationship_change");
      await client.query(
        `UPDATE gestoque_stock.scope_organization_responsibilities
         SET valid_from = now() - interval '2 hours', valid_until = now() - interval '1 hour'
         WHERE tenant_id = $1 AND section_id = 'section'`,
        [tenant],
      );
      expect(await evaluate()).toBe(organizationalScope !== "E2");
      await client.query(
        `INSERT INTO gestoque_stock.scope_organization_responsibilities
           (tenant_id, membership_id, group_id, scope_level, valid_from)
         VALUES ($1, $2, 'group', 'group', now())`,
        [tenant, actor.id],
      );
      expect(await evaluate()).toBe(true);
      await client.query("ROLLBACK TO SAVEPOINT relationship_change");

      await client.query(
        "DELETE FROM gestoque_stock.reservation_grant_resources WHERE tenant_id = $1",
        [tenant],
      );
      expect(await evaluate()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT relationship_change");
      await client.query("SET LOCAL ROLE gestoque_app");
      await expect(bindReservationOrderItemInTransaction(client, link)).rejects.toMatchObject({
        code: "42501",
      });
      await client.query("ROLLBACK TO SAVEPOINT relationship_change");

      await expect(
        bindReservationOrderItemInTransaction(client, { ...link, tenantId: "ci-other-tenant" }),
      ).rejects.toMatchObject({ code: "23503" });
    } finally {
      await client.query("ROLLBACK");
      await client.end();
    }
  });
});
