import { ORDINARY_USER } from "@/domain/access/root-identity";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import { hasPersistedAuthorityInTransaction } from "./operation-authority.server";
import { hasCurrentOperationGrantInTransaction } from "./operation-grants.server";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import type { OperationPolicy } from "@/domain/access/operation-policy";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const policy: OperationPolicy = {
  operation: "CI-CONTEXT",
  profile: "responsavel_estoque",
  organizationalScope: "E3",
  dataScope: "S3",
};

describe("Reservation authority backend with PostgreSQL", () => {
  it.each([
    [
      "actor",
      "operation_grants",
      "id IN (SELECT g.id FROM gestoque_stock.operation_grants g JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id WHERE p.membership_id=$1)",
    ],
    [
      "approval",
      "operation_grants",
      "id IN (SELECT grant_id FROM gestoque_stock.operation_approvals WHERE tenant_id=$1)",
    ],
    ["attestation", "reservation_authority_attestations", "tenant_id=$1"],
    [
      "delegation",
      "authority_verifier_delegations",
      "definition_id IN (SELECT id FROM gestoque_stock.authority_evidence_definitions WHERE tenant_id=$1)",
    ],
  ])("rejects %s expiration during a lock wait", async (target, table, where) => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl)
      throw new Error("Disposable database required");
    const reader = new Client({ connectionString: adminUrl });
    const writer = new Client({ connectionString: adminUrl });
    const tenantId = "ci-expiry-" + randomUUID();
    try {
      await reader.connect();
      await writer.connect();
      for (const fixture of ["authority", "conditional"]) {
        await reader.query(
          readFileSync(`db/tests/backend_${fixture}_fixture.sql`, "utf8").replaceAll(
            "ci-backend-authority",
            tenantId,
          ),
        );
      }
      const actor = (
        await reader.query(
          "SELECT id, identity_id, pg_backend_pid() AS pid FROM gestoque_stock.tenant_memberships WHERE tenant_id=$1 AND identity_id=granted_by_identity_id AND identity_id NOT IN (SELECT verified_by_identity_id FROM gestoque_stock.reservation_authority_attestations WHERE tenant_id=$1)",
          [tenantId],
        )
      ).rows[0];
      const context = {
        tenantId,
        identity: { kind: ORDINARY_USER, userId: actor.identity_id },
        membership: { id: actor.id },
      } as AuthenticatedTenantContext;
      const check = () =>
        hasPersistedAuthorityInTransaction(
          reader,
          context,
          policy,
          "11111111-1111-4111-8111-111111111111",
          { id: "r", lineId: "l", quantity: 5 },
          [],
        );
      await reader.query("BEGIN");
      expect(await check()).toBe(true);
      await reader.query("COMMIT");
      const key = [target === "actor" ? actor.id : tenantId];
      await writer.query("BEGIN");
      expect(
        (await writer.query(`SELECT 1 FROM gestoque_stock.${table} WHERE ${where} FOR UPDATE`, key))
          .rowCount,
      ).toBe(1);
      await reader.query("BEGIN");
      await reader.query("SET LOCAL lock_timeout='5s'");
      const pending = check();
      try {
        let blocked = false;
        for (let i = 0; i < 100 && !blocked; i++) {
          blocked = (
            await writer.query("SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS waiting", [
              actor.pid,
            ])
          ).rows[0].waiting;
          if (!blocked) await writer.query("SELECT pg_sleep(0.01)");
        }
        expect(blocked).toBe(true);
        await writer.query(
          `UPDATE gestoque_stock.${table} SET valid_until=clock_timestamp() WHERE ${where}`,
          key,
        );
        await writer.query("COMMIT");
      } catch (error) {
        await writer.query("ROLLBACK");
        await pending;
        throw error;
      }
      const decision = await pending;
      if (target === "actor")
        expect(await hasCurrentOperationGrantInTransaction(reader, context, policy)).toBe(false);
      expect(decision).toBe(false);
    } finally {
      await Promise.all([reader.end(), writer.end()]);
    }
  });

  it.each([
    [
      "rule",
      "UPDATE gestoque_stock.operation_authority_rules SET revoked_at = clock_timestamp() WHERE tenant_id = $1",
    ],
    [
      "approval",
      "UPDATE gestoque_stock.operation_approvals SET revoked_at = clock_timestamp() WHERE tenant_id = $1 AND reservation_context_instance_id IS NOT NULL",
    ],
    [
      "conditional",
      "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at = clock_timestamp() WHERE tenant_id = $1",
    ],
    [
      "exceptional",
      "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at = clock_timestamp() WHERE tenant_id = $1",
    ],
    [
      "definition",
      "UPDATE gestoque_stock.authority_evidence_definitions SET revoked_at = clock_timestamp() WHERE tenant_id = $1",
    ],
    [
      "delegation",
      `UPDATE gestoque_stock.authority_verifier_delegations SET revoked_at = clock_timestamp()
      WHERE definition_id IN (SELECT id FROM gestoque_stock.authority_evidence_definitions WHERE tenant_id = $1)`,
    ],
    [
      "verifier profile",
      `UPDATE gestoque_stock.membership_profiles SET revoked_at = clock_timestamp()
      WHERE id IN (SELECT g.membership_profile_id FROM gestoque_stock.operation_grants g
      JOIN gestoque_stock.reservation_authority_attestations a ON a.verifier_grant_id = g.id WHERE a.tenant_id = $1)`,
    ],
    [
      "approver grant",
      `UPDATE gestoque_stock.operation_grants SET revoked_at = clock_timestamp()
      WHERE id IN (SELECT grant_id FROM gestoque_stock.operation_approvals WHERE tenant_id = $1)`,
    ],
    [
      "approver membership",
      `UPDATE gestoque_stock.tenant_memberships SET valid_until = clock_timestamp()
      WHERE tenant_id = $1 AND identity_id IN (SELECT approver_identity_id FROM gestoque_stock.operation_approvals WHERE tenant_id = $1)`,
    ],
    [
      "line assignment",
      `DELETE FROM gestoque_stock.reservation_grant_resources WHERE tenant_id = $1
      AND grant_id IN (SELECT grant_id FROM gestoque_stock.operation_approvals WHERE tenant_id = $1)`,
    ],
    [
      "requirement",
      `UPDATE gestoque_stock.operation_authority_requirements SET minimum_approvals = 2
      WHERE rule_id IN (SELECT id FROM gestoque_stock.operation_authority_rules WHERE tenant_id = $1)`,
    ],
    [
      "new definition",
      `INSERT INTO gestoque_stock.authority_evidence_definitions
        (rule_id, tenant_id, operation_code, kind, institutional_reference, version, configured_by_identity_id)
       SELECT rule_id, tenant_id, operation_code, kind, institutional_reference, version + 1, configured_by_identity_id
       FROM gestoque_stock.authority_evidence_definitions WHERE tenant_id = $1`,
    ],
    [
      "new requirement",
      `INSERT INTO gestoque_stock.operation_authority_requirements
      SELECT id, 'dual', 2, false FROM gestoque_stock.operation_authority_rules WHERE tenant_id = $1`,
    ],
  ])("protects %s and rechecks after concurrent change", async (target, change) => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl)
      throw new Error("Disposable database required");
    const reader = new Client({ connectionString: adminUrl });
    const writer = new Client({ connectionString: adminUrl });
    // Both sessions need committed rows. Contexts are immutable, so isolate each run.
    const tenantId = `ci-concurrency-${randomUUID()}`;
    const instance = "11111111-1111-4111-8111-111111111111";
    try {
      await reader.connect();
      await writer.connect();
      await reader.query(
        readFileSync("db/tests/backend_authority_fixture.sql", "utf8").replaceAll(
          "ci-backend-authority",
          tenantId,
        ),
      );
      const actor = await reader.query(
        `SELECT id, identity_id FROM gestoque_stock.tenant_memberships
         WHERE tenant_id = $1 AND identity_id = granted_by_identity_id`,
        [tenantId],
      );
      await reader.query(
        readFileSync("db/tests/backend_conditional_fixture.sql", "utf8").replaceAll(
          "ci-backend-authority",
          tenantId,
        ),
      );
      if (target === "exceptional") {
        await reader.query(
          "UPDATE gestoque_stock.operation_authority_rules SET mode='exceptional', requires_condition=false WHERE tenant_id=$1",
          [tenantId],
        );
        await reader.query(
          "UPDATE gestoque_stock.authority_evidence_definitions SET kind='exceptional' WHERE tenant_id=$1",
          [tenantId],
        );
      }
      if (target === "requirement") {
        await reader.query(
          `INSERT INTO gestoque_stock.operation_authority_requirements
          SELECT id, 'simple', 1, false FROM gestoque_stock.operation_authority_rules WHERE tenant_id = $1`,
          [tenantId],
        );
      }
      const context = {
        tenantId,
        identity: {
          kind: ORDINARY_USER,
          userId: actor.rows[0].identity_id,
        },
        membership: { id: actor.rows[0].id },
      } as AuthenticatedTenantContext;
      const check = () =>
        hasPersistedAuthorityInTransaction(
          reader,
          context,
          policy,
          instance,
          { id: "r", lineId: "l", quantity: 5 },
          [],
        );
      const revoke = () => writer.query(change, [tenantId]);
      await writer.query("SET lock_timeout = '250ms'");
      await reader.query("BEGIN");
      expect(await check()).toBe(true);
      if (target === "approval") {
        const otherTenant = `ci-other-${randomUUID()}`;
        await writer.query(
          readFileSync("db/tests/backend_authority_fixture.sql", "utf8").replaceAll(
            "ci-backend-authority",
            otherTenant,
          ),
        );
        expect(
          (
            await writer.query(
              "UPDATE gestoque_stock.operation_authority_rules SET revoked_at=clock_timestamp() WHERE tenant_id=$1",
              [otherTenant],
            )
          ).rowCount,
        ).toBe(1);
        const other = await writer.query(
          `UPDATE gestoque_stock.operation_approvals a SET revoked_at = clock_timestamp()
           FROM gestoque_stock.operation_approvals b
           WHERE a.tenant_id = $1 AND a.rule_id = b.rule_id
             AND a.approver_identity_id = b.approver_identity_id AND a.id <> b.id
             AND a.operation_instance_id <> $2 AND b.operation_instance_id = $2
           RETURNING b.approver_identity_id`,
          [tenantId, instance],
        );
        expect(other.rowCount).toBe(1);
        expect(await check()).toBe(true);
        const resource = { id: "r", lineId: "l", quantity: 5 };
        expect(
          await hasPersistedAuthorityInTransaction(reader, context, policy, instance, resource, [
            other.rows[0].approver_identity_id,
          ]),
        ).toBe(false);
        expect(
          await hasPersistedAuthorityInTransaction(
            reader,
            { ...context, tenantId: otherTenant } as AuthenticatedTenantContext,
            policy,
            instance,
            resource,
            [],
          ),
        ).toBe(false);
        expect(
          await hasPersistedAuthorityInTransaction(
            reader,
            context,
            policy,
            instance,
            { ...resource, id: "other" },
            [],
          ),
        ).toBe(false);
      }
      await expect(revoke()).rejects.toMatchObject({ code: "55P03" });
      await reader.query("ROLLBACK");
      if (target === "new requirement") {
        await reader.query("BEGIN ISOLATION LEVEL REPEATABLE READ");
        await reader.query("SELECT 1");
        expect((await revoke()).rowCount).toBe(1);
        expect(await check()).toBe(false);
        await reader.query("ROLLBACK");
      } else if (target === "conditional") {
        // A revocation committing between the approval and attestation reads must win.
        let changed = false;
        const interleaved = {
          async query(sql: string, values: unknown[]) {
            const result = await reader.query(sql, values);
            if (sql.includes("FOR SHARE OF a, g") && !changed) {
              expect((await revoke()).rowCount).toBe(1);
              changed = true;
            }
            return result;
          },
        } as unknown as Client;
        await reader.query("BEGIN");
        expect(
          await hasPersistedAuthorityInTransaction(
            interleaved,
            context,
            policy,
            instance,
            { id: "r", lineId: "l", quantity: 5 },
            [],
          ),
        ).toBe(false);
        expect(changed).toBe(true);
        await reader.query("ROLLBACK");
      } else {
        expect((await revoke()).rowCount).toBe(1);
      }
      await reader.query("BEGIN");
      expect(await check()).toBe(false);
      await reader.query("ROLLBACK");
    } finally {
      await Promise.all([reader.end(), writer.end()]);
    }
  });

  it("resolves only the exact approval and attestation across instances and Tenants", async () => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl)
      throw new Error("Disposable database required");
    const client = new Client({ connectionString: adminUrl });
    await client.connect();
    try {
      await client.query("BEGIN");
      const tenantId = "ci-backend-authority";
      const otherTenant = "ci-other-evidence";
      const instance = "11111111-1111-4111-8111-111111111111";
      const fixture = readFileSync("db/tests/backend_authority_fixture.sql", "utf8");
      await client.query(fixture);
      await client.query(fixture.replaceAll(tenantId, otherTenant));
      const actor = (
        await client.query(
          "SELECT id, identity_id FROM gestoque_stock.tenant_memberships WHERE tenant_id=$1 AND identity_id=granted_by_identity_id",
          [tenantId],
        )
      ).rows[0];
      const context = {
        tenantId,
        identity: { kind: ORDINARY_USER, userId: actor.identity_id },
        membership: { id: actor.id },
      } as AuthenticatedTenantContext;
      const conditional = readFileSync("db/tests/backend_conditional_fixture.sql", "utf8");
      await client.query(conditional);
      await client.query(conditional.replaceAll(tenantId, otherTenant));

      // Create a second fully bound intent without modifying historical approvals.
      const second = randomUUID();
      await client.query(
        `INSERT INTO gestoque_stock.reservation_authority_contexts
         (tenant_id,operation_code,operation_instance_id,reservation_id,line_id,expected_status,
          expected_event_sequence,requested_quantity,organizational_scope,data_scope)
         SELECT tenant_id,operation_code,$3,reservation_id,line_id,expected_status,
          expected_event_sequence,requested_quantity,organizational_scope,data_scope
         FROM gestoque_stock.reservation_authority_contexts WHERE tenant_id=$1 AND operation_instance_id=$2`,
        [tenantId, instance, second],
      );
      const copyApproval = `INSERT INTO gestoque_stock.operation_approvals
        (rule_id,tenant_id,operation_code,operation_instance_id,approver_identity_id,grant_id,reservation_context_instance_id)
        SELECT rule_id,$3,operation_code,$4,approver_identity_id,grant_id,$4
        FROM gestoque_stock.operation_approvals WHERE tenant_id=$1 AND operation_instance_id=$2 RETURNING id`;
      const copyAttestation = `INSERT INTO gestoque_stock.reservation_authority_attestations
        (definition_id,tenant_id,operation_code,operation_instance_id,verified_by_identity_id,
         evidence_reference,justification,valid_until,verifier_grant_id)
        SELECT definition_id,$3,operation_code,$4,verified_by_identity_id,
         evidence_reference,justification,valid_until,verifier_grant_id
        FROM gestoque_stock.reservation_authority_attestations WHERE tenant_id=$1 AND operation_instance_id=$2 RETURNING id`;
      const args = [tenantId, instance, tenantId, second];
      const approval = (await client.query(copyApproval, args)).rows[0].id;
      const attestation = (await client.query(copyAttestation, args)).rows[0].id;
      // Observe the adapter's actual result, without substituting a test JOIN.
      let evidence: unknown;
      const observed = {
        async query(sql: string, values: unknown[]) {
          const result = await client.query(sql, values);
          if (sql.includes("read_exact_reservation_authority")) {
            evidence = result.rows;
          }
          return result;
        },
      } as unknown as Client;
      expect(
        await hasPersistedAuthorityInTransaction(
          observed,
          context,
          policy,
          second,
          { id: "r", lineId: "l", quantity: 5 },
          [],
        ),
      ).toBe(true);
      expect(evidence).toMatchObject([
        { approval_id: approval, attestations: [{ attestation_id: attestation }] },
      ]);
      const check = (id: string) =>
        hasPersistedAuthorityInTransaction(
          client,
          context,
          policy,
          id,
          { id: "r", lineId: "l", quantity: 5 },
          [],
        );
      expect(await check(instance)).toBe(true);
      expect(await check(second)).toBe(true);
      for (const mismatch of [
        `UPDATE gestoque_stock.operation_approvals a SET grant_id=t.verifier_grant_id
         FROM gestoque_stock.reservation_authority_attestations t WHERE a.id=$1 AND t.id=$2`,
        `UPDATE gestoque_stock.reservation_authority_attestations t SET verified_by_identity_id=a.approver_identity_id
         FROM gestoque_stock.operation_approvals a WHERE a.id=$1 AND t.id=$2`,
      ]) {
        await client.query("SAVEPOINT mismatched_grant");
        expect((await client.query(mismatch, [approval, attestation])).rowCount).toBe(1);
        expect(await check(second)).toBe(false);
        expect(await check(instance)).toBe(true);
        await client.query("ROLLBACK TO mismatched_grant");
      }
      for (const [table, id, copy] of [
        ["operation_approvals", approval, copyApproval],
        ["reservation_authority_attestations", attestation, copyAttestation],
      ] as const) {
        await client.query("SAVEPOINT exact_evidence");
        await client.query(`UPDATE gestoque_stock.${table} SET revoked_at=now() WHERE id=$1`, [id]);
        expect(await check(second)).toBe(false);
        expect(await check(instance)).toBe(true);
        // Revocation does not release the unique key. The other Tenant also has
        // the same instance, but cannot borrow this rule or definition.
        for (const [tenant, intent, code] of [
          [tenantId, second, "23505"],
          [otherTenant, instance, "23503"],
        ]) {
          await client.query("SAVEPOINT rejected_copy");
          await expect(
            client.query(copy, [tenantId, instance, tenant, intent]),
          ).rejects.toMatchObject({ code });
          await client.query("ROLLBACK TO rejected_copy");
        }
        await client.query("ROLLBACK TO exact_evidence");
        expect(await check(second)).toBe(true);
      }
    } finally {
      await client.query("ROLLBACK");
      await client.end();
    }
  });

  it("evaluates real persisted evidence and denies changed requests", async () => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl)
      throw new Error("Disposable database required");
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
        identity: { kind: ORDINARY_USER, userId: actor.identity_id },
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
      await client.query("SAVEPOINT scope_evidence");
      // Identical reservation, line and operation IDs in a second Tenant cannot satisfy this membership.
      await client.query(
        readFileSync("db/tests/backend_authority_fixture.sql", "utf8").replaceAll(
          "ci-backend-authority",
          "ci-backend-authority-other",
        ),
      );
      expect(
        await hasPersistedAuthorityInTransaction(
          client,
          { ...context, tenantId: "ci-backend-authority-other" },
          policy,
          instance,
          resource,
          [],
        ),
      ).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT scope_evidence");

      const evaluateScope = (requestedPolicy = policy) =>
        hasPersistedAuthorityInTransaction(
          client,
          context,
          requestedPolicy,
          instance,
          resource,
          [],
        );
      for (const validity of [
        { from: "-2 hours", until: "-1 hour", authorized: false },
        { from: "1 hour", until: "2 hours", authorized: false },
        // now() is BEGIN, which precedes the final decision in this transaction.
        { from: "0 seconds", until: "0 seconds", authorized: false },
        { from: "0 seconds", until: "1 hour", authorized: true },
      ]) {
        await client.query(
          `UPDATE gestoque_stock.tenant_memberships
           SET valid_from = now() + $2::interval, valid_until = now() + $3::interval
           WHERE id = $1`,
          [context.membership.id, validity.from, validity.until],
        );
        expect(await evaluateScope()).toBe(validity.authorized);
        await client.query("ROLLBACK TO SAVEPOINT scope_evidence");
      }
      expect(
        await hasPersistedAuthorityInTransaction(
          client,
          context,
          policy,
          "33333333-3333-4333-8333-333333333333",
          resource,
          [],
        ),
      ).toBe(false);
      expect(await evaluateScope({ ...policy, operation: "CI-OTHER" })).toBe(false);
      await client.query(
        "UPDATE gestoque_stock.tenant_memberships SET status = 'inactive' WHERE id = $1",
        [context.membership.id],
      );
      expect(await evaluateScope()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT scope_evidence");
      await client.query(
        "DELETE FROM gestoque_stock.reservation_grant_resources WHERE tenant_id = $1",
        [context.tenantId],
      );
      expect(await evaluateScope()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT scope_evidence");

      for (const unsupported of [
        { ...policy, organizationalScope: "E0" },
        { ...policy, organizationalScope: "E1" },
        { ...policy, organizationalScope: "E2" },
        { ...policy, dataScope: "S0" },
        { ...policy, dataScope: "S1" },
      ] satisfies OperationPolicy[]) {
        await client.query(
          `UPDATE gestoque_stock.operation_grants g
           SET organizational_scope = $2, data_scope = $3
           FROM gestoque_stock.membership_profiles p
           JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
           WHERE g.membership_profile_id = p.id AND m.tenant_id = $1`,
          [context.tenantId, unsupported.organizationalScope, unsupported.dataScope],
        );
        const unsupportedInstance = "22222222-2222-4222-8222-222222222222";
        await client.query(
          `INSERT INTO gestoque_stock.reservation_authority_contexts
             (tenant_id, operation_code, operation_instance_id, reservation_id, line_id,
              expected_status, expected_event_sequence, requested_quantity, organizational_scope, data_scope)
           SELECT tenant_id, operation_code, $3, reservation_id, line_id, expected_status,
                  expected_event_sequence, requested_quantity, $4, $5
           FROM gestoque_stock.reservation_authority_contexts
           WHERE tenant_id = $1 AND operation_instance_id = $2`,
          [
            context.tenantId,
            instance,
            unsupportedInstance,
            unsupported.organizationalScope,
            unsupported.dataScope,
          ],
        );
        await client.query(
          `INSERT INTO gestoque_stock.operation_approvals
             (rule_id, tenant_id, operation_code, operation_instance_id, approver_identity_id,
              grant_id, reservation_context_instance_id)
           SELECT rule_id, tenant_id, operation_code, $3, approver_identity_id, grant_id, $3
           FROM gestoque_stock.operation_approvals
           WHERE tenant_id = $1 AND operation_instance_id = $2`,
          [context.tenantId, instance, unsupportedInstance],
        );
        // Matching stored codes cannot establish the missing relationship.
        expect(
          await hasPersistedAuthorityInTransaction(
            client,
            context,
            unsupported,
            unsupportedInstance,
            resource,
            [],
          ),
        ).toBe(false);
        await client.query("ROLLBACK TO SAVEPOINT scope_evidence");
      }
      expect(await evaluateScope()).toBe(true);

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
        "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at = now() WHERE tenant_id = $1",
        [context.tenantId],
      );
      let evidenceChanged = false;
      const changingEvidenceClient = {
        async query(statement: string, parameters: unknown[]) {
          const rows = await client.query(statement, parameters);
          if (!evidenceChanged && statement.includes("read_exact_reservation_authority")) {
            evidenceChanged = true;
            await client.query(
              "UPDATE gestoque_stock.operation_approvals SET revoked_at = now() WHERE tenant_id = $1",
              [context.tenantId],
            );
            await client.query(
              "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at = NULL WHERE tenant_id = $1",
              [context.tenantId],
            );
          }
          return rows;
        },
      } as unknown as Client;
      expect(
        await hasPersistedAuthorityInTransaction(
          changingEvidenceClient,
          context,
          policy,
          instance,
          resource,
          [],
        ),
      ).toBe(false);
      expect(evidenceChanged).toBe(true);
      expect(await check()).toBe(false);
      await client.query("ROLLBACK TO SAVEPOINT evidence");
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
