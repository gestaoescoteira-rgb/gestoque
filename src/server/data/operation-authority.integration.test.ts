import { readFileSync } from "node:fs";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import { hasPersistedAuthorityInTransaction } from "./operation-authority.server";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import type { OperationPolicy } from "@/domain/access/operation-policy";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const policy: OperationPolicy = {
  operation: "CI-CONTEXT",
  profile: "responsavel_estoque",
  organizationalScope: "E1",
  dataScope: "S1",
};

describe("Reservation authority backend with PostgreSQL", () => {
  it("evaluates real persisted evidence and denies changed requests", async () => {
    if (process.env.TEST_DATABASE_URL !== adminUrl) throw new Error("Disposable database required");
    const client = new Client({ connectionString: adminUrl });
    await client.connect();
    try {
      await client.query("BEGIN");
      await client.query(readFileSync("db/tests/backend_authority_fixture.sql", "utf8"));
      const result = await client.query(
        `SELECT m.id, m.identity_id FROM gestoque_stock.tenant_memberships m
         JOIN gestoque_stock.membership_profiles p ON p.membership_id = m.id
         JOIN gestoque_stock.operation_grants g ON g.membership_profile_id = p.id
         WHERE m.tenant_id = 'ci-backend-authority'
           AND NOT EXISTS (
             SELECT 1 FROM gestoque_stock.operation_approvals a
             WHERE a.approver_identity_id = m.identity_id
           )`,
      );
      const actor = result.rows[0];
      const context = {
        identity: { userId: actor.identity_id },
        membership: { id: actor.id },
        tenantId: "ci-backend-authority",
      } as AuthenticatedTenantContext;
      const instance = "11111111-1111-4111-8111-111111111111";
      const resource = { id: "r", lineId: "l", quantity: 5 };
      expect(
        await hasPersistedAuthorityInTransaction(client, context, policy, instance, resource, []),
      ).toBe(true);
      expect(
        await hasPersistedAuthorityInTransaction(
          client,
          context,
          policy,
          instance,
          { ...resource, quantity: 6 },
          [],
        ),
      ).toBe(false);
      expect(
        await hasPersistedAuthorityInTransaction(
          client,
          context,
          policy,
          instance,
          { ...resource, lineId: "other" },
          [],
        ),
      ).toBe(false);
      await client.query("SAVEPOINT actor_grant");
      // A current grant for the requested profile plus a line assignment for another profile.
      await client.query(
        "UPDATE gestoque_stock.membership_profiles SET profile_code = 'chefe_secao' WHERE membership_id = $1",
        [context.membership.id],
      );
      await client.query(
        `WITH requested_profile AS (
           INSERT INTO gestoque_stock.membership_profiles
             (membership_id, profile_code, granted_by_identity_id)
           VALUES ($1, $2, $3)
           RETURNING id
         )
         INSERT INTO gestoque_stock.operation_grants
           (membership_profile_id, operation_code, organizational_scope, data_scope, granted_by_identity_id)
         SELECT id, $4, $5, $6, $3 FROM requested_profile`,
        [
          context.membership.id,
          policy.profile,
          context.identity.userId,
          policy.operation,
          policy.organizationalScope,
          policy.dataScope,
        ],
      );
      const checkActor = () =>
        hasPersistedAuthorityInTransaction(client, context, policy, instance, resource, []);
      expect(await checkActor()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT actor_grant");

      for (const change of [
        "organizational_scope = 'E2'",
        "data_scope = 'S2'",
        "operation_code = 'CI-OTHER'",
        "valid_from = now() + interval '1 hour'",
        "valid_from = now() - interval '2 hours', valid_until = now() - interval '1 hour'",
        "revoked_at = now()",
      ]) {
        await client.query(
          `UPDATE gestoque_stock.operation_grants g SET ${change}
           FROM gestoque_stock.membership_profiles p
           WHERE g.membership_profile_id = p.id AND p.membership_id = $1`,
          [context.membership.id],
        );
        expect(await checkActor()).toBe(false);
        await client.query("ROLLBACK TO SAVEPOINT actor_grant");
      }
      expect(await checkActor()).toBe(true);
      await client.query(readFileSync("db/tests/backend_conditional_fixture.sql", "utf8"));
      const check = (excluded: string[] = []) =>
        hasPersistedAuthorityInTransaction(client, context, policy, instance, resource, excluded);
      expect(await check()).toBe(true);
      const verifier = await client.query(
        "SELECT verified_by_identity_id FROM gestoque_stock.reservation_authority_attestations WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check([verifier.rows[0].verified_by_identity_id])).toBe(false);
      await client.query("SAVEPOINT evidence");
      await client.query(
        "UPDATE gestoque_stock.reservation_authority_attestations SET verified_at = now() - interval '2 hours', valid_until = now() - interval '1 hour' WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT evidence");
      await client.query(
        "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at = now() WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT evidence");
      await client.query(
        "UPDATE gestoque_stock.operation_authority_rules SET mode = 'exceptional' WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT evidence");
      await client.query(
        "UPDATE gestoque_stock.operation_authority_rules SET mode = 'exceptional' WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(false);
      await client.query(
        "UPDATE gestoque_stock.authority_evidence_definitions SET kind = 'exceptional' WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(false);
      await client.query(
        "UPDATE gestoque_stock.operation_authority_rules SET requires_condition = false WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(true);
      await client.query(
        "UPDATE gestoque_stock.operation_approvals SET revoked_at = now() WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await check()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT evidence");
      await client.query("SET LOCAL ROLE gestoque_app");
      await expect(
        hasPersistedAuthorityInTransaction(client, context, policy, instance, resource, []),
      ).rejects.toThrow();
    } finally {
      await client.query("ROLLBACK");
      await client.end();
    }
  });
});
