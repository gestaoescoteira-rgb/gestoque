import { ORDINARY_USER } from "@/domain/access/root-identity";
import { readFileSync } from "node:fs";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { hasPersistedAuthorityInTransaction } from "./operation-authority.server";
import {
  bindReservationOrderItemInTransaction,
  persistOperationalDataNeedInTransaction,
  type InstitutionalOperationalNeedSource,
  type InstitutionalReservationItemSource,
  type InstitutionalReservationRelationshipSource,
  type LockedReservationRelationshipEvidence,
  type OperationalDataNeedKey,
} from "./reservation-scope-relationships.server";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const tenant = "ci-reservation-relationships";
const resource = { id: "r", lineId: "l", quantity: 5 };
const instance = "11111111-1111-4111-8111-111111111111";
const link = {
  tenantId: tenant,
  reservationId: resource.id,
  lineId: resource.lineId,
};

function itemSource(itemId: string): InstitutionalReservationItemSource {
  return {
    async findReservationItem(client, key) {
      const result = await client.query<{ id: string; tenant_id: string; order_id: string }>(
        `SELECT id, tenant_id, order_id FROM gestoque_stock.scope_order_items
         WHERE tenant_id = $1 AND order_id = $2 AND id = $3 FOR SHARE`,
        [key.tenantId, key.orderId, itemId],
      );
      const item = result.rows[0];
      return item
        ? { ...key, tenantId: item.tenant_id, orderId: item.order_id, itemId: item.id }
        : null;
    },
  };
}

const needSource: InstitutionalOperationalNeedSource = {
  async lockOperationalDataNeed(client, key) {
    const result = await client.query<
      {
        reference: string;
        validFrom: string;
        validUntil: string | null;
        revokedAt: string | null;
      } & OperationalDataNeedKey
    >(
      `SELECT tenant_id AS "tenantId", reservation_id AS "reservationId", line_id AS "lineId",
              operation_code AS operation, instance_id AS "operationId", grant_id AS "grantId",
              reference, valid_from::text AS "validFrom", valid_until::text AS "validUntil",
              revoked_at::text AS "revokedAt"
       FROM fixture_need_source
       WHERE (tenant_id, operation_code, instance_id, grant_id, reservation_id, line_id) =
         ($1, $2, $3, $4, $5, $6) FOR SHARE`,
      [key.tenantId, key.operation, key.operationId, key.grantId, key.reservationId, key.lineId],
    );
    return result.rows[0] ?? null;
  },
};

const fixtureRelationships: InstitutionalReservationRelationshipSource = {
  async lockReservationRelationships(client, key) {
    const result = await client.query<LockedReservationRelationshipEvidence>(
      `SELECT x.tenant_id AS "tenantId", x.reservation_id AS "reservationId", x.line_id AS "lineId",
              $4::uuid AS "membershipId", x.order_id AS "orderId", x.order_item_id AS "orderItemId",
              o.requester_membership_id AS "requesterMembershipId",
              o.owner_membership_id AS "ownerMembershipId", a.id AS "associateId",
              a.group_id AS "groupId", a.section_id AS "sectionId",
              to_jsonb(ARRAY(SELECT jsonb_build_object(
                'id', v.id, 'validFrom', v.valid_from, 'validUntil', v.valid_until, 'revokedAt', v.revoked_at
              ) FROM gestoque_stock.scope_associate_relationships v
                WHERE v.tenant_id = x.tenant_id AND v.membership_id = $4
                  AND v.associate_id = a.id
                FOR SHARE)) AS "associateRelationships",
              to_jsonb(ARRAY(SELECT jsonb_build_object(
                'id', v.id, 'validFrom', v.valid_from, 'validUntil', v.valid_until, 'revokedAt', v.revoked_at
              ) FROM gestoque_stock.scope_organization_responsibilities v
                WHERE v.tenant_id = x.tenant_id AND v.membership_id = $4
                  AND v.group_id = a.group_id
                FOR SHARE)) AS "organizationResponsibilities"
       FROM gestoque_stock.reservation_line_order_items x
       JOIN gestoque_stock.scope_order_items i
         ON (i.tenant_id, i.order_id, i.id) = (x.tenant_id, x.order_id, x.order_item_id)
       JOIN gestoque_stock.scope_orders o ON (o.tenant_id, o.id) = (i.tenant_id, i.order_id)
       JOIN gestoque_stock.scope_associates a ON (a.tenant_id, a.id) = (i.tenant_id, i.associate_id)
       WHERE (x.tenant_id, x.reservation_id, x.line_id) = ($1, $2, $3)
       FOR SHARE OF x, i, o, a`,
      [key.tenantId, key.reservationId, key.lineId, key.membershipId],
    );
    return result.rows[0] ?? null;
  },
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
    let needWriter: Client | undefined;
    let sharedNeedSource = false;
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
        identity: { kind: ORDINARY_USER, userId: actor.identity_id },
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
        hasPersistedAuthorityInTransaction(
          client,
          selectedContext,
          policy,
          instance,
          resource,
          [],
          {
            operationalNeeds: needSource,
            relationships: fixtureRelationships,
          },
        );
      const tenantOnly = organizationalScope === "E3" && dataScope === "S2";
      if (dataScope === "S2") {
        const grants = await client.query<{ id: string }>(
          `SELECT g.id FROM gestoque_stock.operation_grants g
           JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
           WHERE p.membership_id = $1 AND g.operation_code = $2`,
          [actor.id, policy.operation],
        );
        const grant = grants.rows[0];
        if (!grant) throw new Error("Fixture did not establish actor grant");
        const key = {
          ...link,
          operation: policy.operation,
          operationId: instance,
          grantId: grant.id,
        };
        const sourceColumns = `(
          tenant_id text, operation_code text, instance_id uuid, grant_id uuid,
          reservation_id text, line_id text, reference text, valid_from timestamptz,
          valid_until timestamptz, revoked_at timestamptz
        )`;
        if (tenantOnly) {
          needWriter = new Client({ connectionString: adminUrl });
          await needWriter.connect();
          await needWriter.query(`CREATE TABLE public.fixture_need_source ${sourceColumns}`);
          sharedNeedSource = true;
        } else {
          await client.query(
            `CREATE TEMP TABLE fixture_need_source ${sourceColumns} ON COMMIT DROP`,
          );
        }
        expect(await evaluate()).toBe(false);
        expect(await persistOperationalDataNeedInTransaction(client, key, needSource)).toBe(false);
        await (needWriter ?? client).query(
          `INSERT INTO fixture_need_source VALUES
             ($1, $2, $3, $4, $5, $6, 'fixture decision', now() - interval '2 hours', NULL, NULL)`,
          [tenant, policy.operation, instance, grant.id, resource.id, resource.lineId],
        );
        expect(
          await persistOperationalDataNeedInTransaction(
            client,
            { ...key, tenantId: "ci-other-tenant" },
            needSource,
          ),
        ).toBe(false);
        if (needWriter) {
          // Seed a prior projection without locking the authoritative row.
          await client.query(
            `INSERT INTO gestoque_stock.reservation_operational_data_needs
             SELECT * FROM public.fixture_need_source`,
          );
        } else {
          expect(await persistOperationalDataNeedInTransaction(client, key, needSource)).toBe(true);
        }
        expect(await evaluate()).toBe(tenantOnly);
        const wrongGrantSource: InstitutionalOperationalNeedSource = {
          async lockOperationalDataNeed(connection, requested) {
            const decision = await needSource.lockOperationalDataNeed(connection, requested);
            return decision
              ? { ...decision, grantId: "22222222-2222-4222-8222-222222222222" }
              : null;
          },
        };
        expect(await persistOperationalDataNeedInTransaction(client, key, wrongGrantSource)).toBe(
          false,
        );
        expect(
          await hasPersistedAuthorityInTransaction(
            client,
            context,
            policy,
            instance,
            resource,
            [],
            {
              operationalNeeds: wrongGrantSource,
              relationships: fixtureRelationships,
            },
          ),
        ).toBe(false);
        if (needWriter) {
          await needWriter.query("SET lock_timeout = '150ms'");
          await expect(
            needWriter.query("UPDATE public.fixture_need_source SET revoked_at = now()"),
          ).rejects.toMatchObject({ code: "55P03" });
        }
        await client.query("SAVEPOINT need_change");
        for (const change of [
          "UPDATE fixture_need_source SET valid_until = now() - interval '1 hour'",
          "UPDATE fixture_need_source SET revoked_at = now()",
          "UPDATE fixture_need_source SET reference = 'changed decision'",
          "UPDATE fixture_need_source SET operation_code = 'CI-OTHER'",
          "UPDATE fixture_need_source SET instance_id = gen_random_uuid()",
          "UPDATE fixture_need_source SET grant_id = gen_random_uuid()",
          "DELETE FROM fixture_need_source",
        ]) {
          await client.query(change);
          expect(await evaluate(), change).toBe(false);
          await client.query("ROLLBACK TO SAVEPOINT need_change");
        }
        expect(await evaluate()).toBe(tenantOnly);
      }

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
      expect(await bindReservationOrderItemInTransaction(client, link)).toBe(false);
      const wrongTenantItem: InstitutionalReservationItemSource = {
        async findReservationItem(connection, key) {
          const item = await itemSource("item").findReservationItem(connection, key);
          return item ? { ...item, tenantId: "ci-other-tenant" } : null;
        },
      };
      expect(await bindReservationOrderItemInTransaction(client, link, wrongTenantItem)).toBe(
        false,
      );
      expect(await bindReservationOrderItemInTransaction(client, link, itemSource("item"))).toBe(
        true,
      );
      expect(await bindReservationOrderItemInTransaction(client, link, itemSource("item"))).toBe(
        true,
      );
      expect(
        await bindReservationOrderItemInTransaction(client, link, itemSource("other-item")),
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
      if (organizationalScope !== "E3") {
        await client.query("SAVEPOINT relationship_expiry");
        // Unrelated associations and sections still have unlimited validity.
        await client.query(
          organizationalScope === "E1"
            ? `UPDATE gestoque_stock.scope_associate_relationships SET valid_until=clock_timestamp()
               WHERE tenant_id=$1 AND membership_id=$2 AND associate_id='associate'`
            : `UPDATE gestoque_stock.scope_organization_responsibilities SET valid_until=clock_timestamp()
               WHERE tenant_id=$1 AND membership_id=$2 AND section_id='section'`,
          [tenant, actor.id],
        );
        expect(await evaluate()).toBe(false);
        await client.query("ROLLBACK TO relationship_expiry");
      }
      if (dataScope === "S2") {
        await client.query("SAVEPOINT need_expiry");
        await client.query("UPDATE fixture_need_source SET valid_until=clock_timestamp()");
        await client.query(
          `UPDATE gestoque_stock.reservation_operational_data_needs SET valid_until=(SELECT valid_until FROM fixture_need_source) WHERE tenant_id=$1`,
          [tenant],
        );
        expect(await evaluate()).toBe(false);
        await client.query("ROLLBACK TO need_expiry");
      }
      expect(
        await hasPersistedAuthorityInTransaction(
          client,
          context,
          policy,
          instance,
          { ...resource, sourceReference: "fixture decision" } as typeof resource,
          [],
        ),
      ).toBe(false);
      if (dataScope === "S1" || organizationalScope === "E2") {
        const changed: InstitutionalReservationRelationshipSource = {
          async lockReservationRelationships(connection, key) {
            const facts = await fixtureRelationships.lockReservationRelationships(connection, key);
            if (!facts) return null;
            return dataScope === "S1"
              ? { ...facts, ownerMembershipId: actor.approver_id }
              : {
                  ...facts,
                  organizationResponsibilities: facts.organizationResponsibilities.map(
                    (responsibility) => ({ ...responsibility, revokedAt: "2020-01-01T00:00:00Z" }),
                  ),
                };
          },
        };
        expect(
          await hasPersistedAuthorityInTransaction(
            client,
            context,
            policy,
            instance,
            resource,
            [],
            {
              operationalNeeds: needSource,
              relationships: changed,
            },
          ),
        ).toBe(false);
      }
      if (dataScope === "S2") {
        expect(
          await hasPersistedAuthorityInTransaction(
            client,
            context,
            policy,
            instance,
            resource,
            [],
            {
              relationships: fixtureRelationships,
            },
          ),
        ).toBe(false);
      }
      if (organizationalScope !== "E3" || dataScope === "S1") {
        expect(
          await hasPersistedAuthorityInTransaction(
            client,
            context,
            policy,
            instance,
            resource,
            [],
            {
              operationalNeeds: needSource,
            },
          ),
        ).toBe(false);
      }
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
        "DELETE FROM gestoque_stock.reservation_operational_data_needs WHERE tenant_id = $1",
        [tenant],
      );
      await client.query(
        "DELETE FROM gestoque_stock.reservation_grant_resources WHERE tenant_id = $1",
        [tenant],
      );
      expect(await evaluate()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT relationship_change");
      await client.query("SET LOCAL ROLE gestoque_app");
      await expect(
        bindReservationOrderItemInTransaction(client, link, itemSource("item")),
      ).rejects.toMatchObject({
        code: "42501",
      });
      await client.query("ROLLBACK TO SAVEPOINT relationship_change");

      expect(
        await bindReservationOrderItemInTransaction(
          client,
          { ...link, tenantId: "ci-other-tenant" },
          itemSource("item"),
        ),
      ).toBe(false);
    } finally {
      try {
        await client.query("ROLLBACK");
        if (sharedNeedSource) await needWriter?.query("DROP TABLE public.fixture_need_source");
      } finally {
        await client.end();
        await needWriter?.end();
      }
    }
  });
});
