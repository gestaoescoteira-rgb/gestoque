import { ORDINARY_USER } from "@/domain/access/root-identity";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { Client } from "pg";
import { expect, it } from "vitest";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { recordJointCancellationDecisionInTransaction } from "./cancellation-release-authorization.server";
import type { JointCancellationDecision } from "./cancellation-approval-need.server";
import {
  OperationAuthorizationDenied,
  requireOperationAuthorization,
} from "../services/operation-authorization.server";
import {
  persistCancellationApprovalNeedInTransaction,
  type CancellationNeedSources,
} from "./cancellation-approval-need.server";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const instanceId = "11111111-1111-4111-8111-111111111111";

// Disposable source doubles. Neither the order producer nor a cancellation event exists here.
const sources: CancellationNeedSources = {
  async lockCancellationParcel(client, tenantId, id, reservationId, lineId) {
    const result = await client.query(
      `SELECT tenant AS "tenantId", instance AS "instanceId", requester AS "requesterIdentityId",
              order_id AS "orderId", item AS "itemId", reservation AS "reservationId",
              line AS "lineId", quantity
       FROM fixture_parcel WHERE tenant=$1 AND instance=$2 AND reservation=$3 AND line=$4 FOR SHARE`,
      [tenantId, id, reservationId, lineId],
    );
    return result.rows[0] ?? null;
  },
  operationalNeeds: {
    async lockOperationalDataNeed(client, key) {
      const result = await client.query(
        `SELECT tenant AS "tenantId", instance AS "operationId", grant_id AS "grantId",
                reservation AS "reservationId", line AS "lineId", 'PER-005' AS operation,
                'ci-only' AS reference, starts::text AS "validFrom", ends::text AS "validUntil",
                revoked::text AS "revokedAt"
         FROM fixture_parcel WHERE tenant=$1 AND instance=$2 AND grant_id=$3 FOR SHARE`,
        [key.tenantId, key.operationId, key.grantId],
      );
      return result.rows[0] ?? null;
    },
  },
};

async function seed(client: Client, tenantId: string) {
  await client.query(
    readFileSync("db/tests/backend_authority_fixture.sql", "utf8")
      .replaceAll("ci-backend-authority", tenantId)
      .replaceAll("CI-CONTEXT", "PER-005")
      .replaceAll("'E3','S3'", "'E3','S2'")
      .replaceAll("responsavel_estoque", "administracao_grupo")
      .replace("'simple',1,false", "'simple',1,true"),
  );
  const result = await client.query(
    `SELECT a.id, a.grant_id, m.id AS membership, m.identity_id AS actor,
            other.identity_id AS requester, other.id AS requester_membership
     FROM gestoque_stock.operation_approvals a
     JOIN gestoque_stock.tenant_memberships m ON m.tenant_id=a.tenant_id AND m.identity_id=a.approver_identity_id
     JOIN gestoque_stock.tenant_memberships other ON other.tenant_id=m.tenant_id AND other.id<>m.id
     WHERE a.tenant_id=$1 AND a.operation_instance_id=$2`,
    [tenantId, instanceId],
  );
  const row = result.rows[0];
  await client.query(
    "INSERT INTO gestoque_stock.scope_associates(tenant_id,id) VALUES ($1,'associate')",
    [tenantId],
  );
  await client.query(
    "INSERT INTO gestoque_stock.scope_orders(tenant_id,id,requester_membership_id) VALUES ($1,'o',$2)",
    [tenantId, row.requester_membership],
  );
  await client.query(
    "INSERT INTO gestoque_stock.scope_order_items VALUES ($1,'o','item','associate')",
    [tenantId],
  );
  await client.query(
    "INSERT INTO gestoque_stock.reservation_line_order_items VALUES ($1,'r','l','o','item')",
    [tenantId],
  );
  await client.query(
    `CREATE TEMP TABLE IF NOT EXISTS fixture_parcel (
      tenant text, instance uuid, requester uuid, grant_id uuid, order_id text, item text,
      reservation text, line text, quantity int, starts timestamptz, ends timestamptz, revoked timestamptz
    )`,
  );
  await client.query(
    `INSERT INTO fixture_parcel SELECT $1::text tenant, $2::uuid instance,
    $3::uuid requester, $4::uuid grant_id, 'o'::text order_id, 'item'::text item, 'r'::text reservation,
    'l'::text line, 5 quantity, now()-interval '1 hour' starts, NULL::timestamptz ends, NULL::timestamptz revoked`,
    [tenantId, instanceId, row.requester, row.grant_id],
  );
  const actor = {
    tenantId,
    identity: { kind: ORDINARY_USER, userId: row.actor },
    membership: { id: row.membership },
  } as AuthenticatedTenantContext;
  return {
    actor,
    key: { approvalId: row.id, instanceId, reservationId: "r", lineId: "l" },
    grantId: row.grant_id,
  };
}

async function connect() {
  if (process.env["TEST_DATABASE_URL"] !== adminUrl)
    throw new Error("Disposable database required");
  const client = new Client({ connectionString: adminUrl });
  await client.connect();
  return client;
}

async function addAttestation(
  client: Client,
  tenantId: string,
  kind: "conditional" | "exceptional",
) {
  await client.query(
    readFileSync("db/tests/backend_conditional_fixture.sql", "utf8")
      .replaceAll("ci-backend-authority", tenantId)
      .replaceAll("CI-CONTEXT", "PER-005")
      .replaceAll("'E3','S3'", "'E3','S2'")
      .replace("mode='conditional'", "mode='simple'")
      .replace("'conditional'", `'${kind}'`),
  );
}

// Technical AG decision only. No order event, physical confirmation or release.
async function seedDecision(client: Client) {
  const tenantId = `ci-joint-${randomUUID()}`;
  const { actor, key, grantId } = await seed(client, tenantId);
  await addAttestation(client, tenantId, "conditional");
  const result = await client.query(
    `SELECT a.id, p.requester, (clock_timestamp()+interval '2 hours')::text AS deadline
     FROM gestoque_stock.reservation_authority_attestations a
     JOIN fixture_parcel p ON p.tenant=a.tenant_id AND p.instance=a.operation_instance_id
     WHERE a.tenant_id=$1`,
    [tenantId],
  );
  const decision: JointCancellationDecision = {
    ...key,
    tenantId,
    grantId,
    requesterIdentityId: result.rows[0].requester,
    orderId: "o",
    itemId: "item",
    quantity: 5,
    expectedStatus: "active",
    expectedSequence: 1,
    conditionalAttestationId: result.rows[0].id,
    effectCode: "M5-D12",
    effectInstanceId: randomUUID(),
    validUntil: result.rows[0].deadline,
  };
  return { actor, decision };
}

it("records only an express, conditioned PER-005 decision for the exact parcel", async () => {
  const client = await connect();
  try {
    await client.query("BEGIN");
    const { actor, decision } = await seedDecision(client);
    const { tenantId, approvalId, conditionalAttestationId } = decision;
    const record = (patch: Partial<JointCancellationDecision> = {}) =>
      recordJointCancellationDecisionInTransaction(
        client,
        actor,
        { ...decision, ...patch },
        sources,
      );
    const counts = async () =>
      (
        await client.query(
          `SELECT
       (SELECT count(*)::int FROM gestoque_stock.cancellation_release_authorizations WHERE tenant_id=$1) AS decisions,
       (SELECT count(*)::int FROM gestoque_stock.reservation_operational_data_needs WHERE tenant_id=$1) AS needs,
       (SELECT count(*)::int FROM gestoque_stock.stock_reservation_events WHERE tenant_id=$1 AND event_type='released') AS releases`,
          [tenantId],
        )
      ).rows[0];
    const empty = { decisions: 0, needs: 0, releases: 0 };
    expect(await recordJointCancellationDecisionInTransaction(client, actor, decision)).toBeNull();
    const missingEffect = { ...decision };
    Reflect.deleteProperty(missingEffect, "effectCode");
    expect(
      await recordJointCancellationDecisionInTransaction(client, actor, missingEffect, sources),
    ).toBeNull();
    await client.query("SAVEPOINT different_tenant");
    const other = await seedDecision(client);
    expect(await record({ approvalId: other.decision.approvalId })).toBeNull();
    expect(
      await record({ conditionalAttestationId: other.decision.conditionalAttestationId }),
    ).toBeNull();
    expect(await counts()).toEqual(empty);
    await client.query("ROLLBACK TO different_tenant");
    for (const patch of [
      { effectInstanceId: "" },
      { approvalId: randomUUID() },
      { grantId: randomUUID() },
      { conditionalAttestationId: randomUUID() },
      { tenantId: "different" },
      { instanceId: randomUUID() },
      { reservationId: "different" },
      { lineId: "other" },
      { orderId: "different" },
      { itemId: "different" },
      { quantity: 4 },
      { expectedSequence: 2 },
      { validUntil: "2000-01-01T00:00:00Z" },
    ]) {
      expect(await record(patch)).toBeNull();
      expect(await counts()).toEqual(empty);
    }
    const changes: [string, string][] = [
      ["UPDATE fixture_parcel SET requester=$1", actor.identity.userId],
      ["UPDATE gestoque_stock.operation_grants SET revoked_at=now() WHERE id=$1", decision.grantId],
      ["UPDATE gestoque_stock.operation_approvals SET revoked_at=now() WHERE id=$1", approvalId],
      [
        "UPDATE gestoque_stock.operation_authority_rules SET requires_condition=false WHERE tenant_id=$1",
        tenantId,
      ],
      [
        "UPDATE gestoque_stock.operation_authority_rules SET minimum_approvals=2 WHERE tenant_id=$1",
        tenantId,
      ],
      [
        "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at=now() WHERE id=$1",
        conditionalAttestationId,
      ],
      [
        "UPDATE gestoque_stock.stock_reservations SET status='released' WHERE tenant_id=$1",
        tenantId,
      ],
      ["DELETE FROM fixture_parcel WHERE tenant=$1", tenantId],
    ];
    for (const [sql, value] of changes) {
      await client.query("SAVEPOINT change");
      expect((await client.query(sql, [value])).rowCount).toBe(1);
      expect(await record(), sql).toBeNull();
      expect(await counts()).toEqual(empty);
      await client.query("ROLLBACK TO change");
    }
    expect(await record()).toBe("recorded");
    expect(await record()).toBeNull();
    expect(await counts()).toEqual({ decisions: 1, needs: 1, releases: 0 });
    const row = await client.query(
      `SELECT j.*, c.requested_quantity, c.expected_status, c.expected_event_sequence,
              j.valid_until=t.valid_until AS bounded
       FROM gestoque_stock.cancellation_release_authorizations j
       JOIN gestoque_stock.reservation_authority_contexts c USING (tenant_id,operation_code,operation_instance_id)
       JOIN gestoque_stock.reservation_authority_attestations t ON t.id=j.attestation_id
       WHERE j.approval_id=$1`,
      [approvalId],
    );
    expect(row.rows[0]).toMatchObject({
      tenant_id: tenantId,
      approval_id: approvalId,
      approver_identity_id: actor.identity.userId,
      requester_identity_id: decision.requesterIdentityId,
      grant_id: decision.grantId,
      attestation_id: conditionalAttestationId,
      operation_code: "PER-005",
      effect_code: "M5-D12",
      effect_instance_id: decision.effectInstanceId,
      operation_instance_id: instanceId,
      order_id: "o",
      order_item_id: "item",
      reservation_id: "r",
      line_id: "l",
      requested_quantity: "5",
      expected_status: "active",
      expected_event_sequence: "1",
      bounded: true,
    });
    expect(() => requireOperationAuthorization(row.rows[0])).toThrow(OperationAuthorizationDenied);
    await client.query("SAVEPOINT immutable_decision");
    await expect(
      client.query(
        "UPDATE gestoque_stock.cancellation_release_authorizations SET effect_instance_id=gen_random_uuid() WHERE approval_id=$1",
        [approvalId],
      ),
    ).rejects.toMatchObject({ code: "P0001" });
    await client.query("ROLLBACK TO immutable_decision");
    await client.query("SAVEPOINT bound_approval");
    await expect(
      client.query("DELETE FROM gestoque_stock.operation_approvals WHERE id=$1", [approvalId]),
    ).rejects.toMatchObject({ code: "23503" });
    await client.query("ROLLBACK TO bound_approval");
    await client.query(
      "UPDATE gestoque_stock.operation_approvals SET revoked_at=clock_timestamp() WHERE id=$1",
      [approvalId],
    );
    expect(await record()).toBeNull();
    expect(await counts()).toEqual({ decisions: 1, needs: 1, releases: 0 });
    await client.query("SAVEPOINT restricted");
    await client.query("SET LOCAL ROLE gestoque_app");
    await expect(
      client.query("SELECT * FROM gestoque_stock.cancellation_release_authorizations"),
    ).rejects.toMatchObject({ code: "42501" });
    await client.query("ROLLBACK TO restricted");
    await client.query("ROLLBACK");
    expect(await counts()).toEqual(empty);
  } finally {
    await client.end();
  }
});

it("uses only the evaluated conditional deadline and the earliest applicable optional limit", async () => {
  const client = await connect();
  try {
    await client.query("BEGIN");
    const { actor, decision } = await seedDecision(client);
    await addAttestation(client, actor.tenantId, "exceptional");
    const extra = await client.query(
      `UPDATE gestoque_stock.reservation_authority_attestations
       SET valid_until=now()+interval '1 minute'
       WHERE tenant_id=$1 AND id<>$2 RETURNING id`,
      [actor.tenantId, decision.conditionalAttestationId],
    );
    expect(extra.rowCount).toBe(1);
    const record = (patch: Partial<JointCancellationDecision> = {}) =>
      recordJointCancellationDecisionInTransaction(
        client,
        actor,
        { ...decision, ...patch },
        sources,
      );
    expect(await record({ conditionalAttestationId: extra.rows[0].id })).toBeNull();
    // Fail at INSERT after projecting S2. The caller's transaction remains usable.
    await expect(record({ effectInstanceId: "invalid-uuid" })).rejects.toMatchObject({
      code: "22P02",
    });
    const empty = await client.query(
      `SELECT tenant_id FROM gestoque_stock.reservation_operational_data_needs WHERE tenant_id=$1
       UNION ALL SELECT tenant_id FROM gestoque_stock.cancellation_release_authorizations WHERE tenant_id=$1`,
      [actor.tenantId],
    );
    expect(empty.rowCount).toBe(0);
    // Only optional deadlines start unbounded. The delegation and condition expire in 60 min.
    for (const minutes of [60, 40, 10]) {
      if (minutes === 40)
        await client.query("UPDATE fixture_parcel SET ends=now()+interval '40 minutes'");
      if (minutes === 10) {
        await client.query(
          "UPDATE gestoque_stock.operation_grants SET valid_until=now()+interval '30 minutes' WHERE id=$1",
          [decision.grantId],
        );
        await client.query(
          "UPDATE gestoque_stock.tenant_memberships SET valid_until=now()+interval '10 minutes' WHERE tenant_id=$1 AND identity_id=$2",
          [actor.tenantId, decision.requesterIdentityId],
        );
      }
      await client.query("SAVEPOINT deadlines");
      expect(await record()).toBe("recorded");
      const verified = await client.query(
        `SELECT kind FROM gestoque_stock.read_verified_authority_attestations(
           'PER-005',$1,'r','l',5,'E3','S2',$2,'administracao_grupo') ORDER BY kind`,
        [decision.instanceId, actor.membership.id],
      );
      expect(verified.rows).toEqual([{ kind: "conditional" }, { kind: "exceptional" }]);
      const stored = await client.query(
        `SELECT attestation_id FROM gestoque_stock.cancellation_release_authorizations
         WHERE approval_id=$1 AND valid_until=now()+make_interval(mins => $2)`,
        [decision.approvalId, minutes],
      );
      expect(stored.rows).toEqual([{ attestation_id: decision.conditionalAttestationId }]);
      await client.query("ROLLBACK TO deadlines");
    }
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});

it.each(["attestation", "S2", "revocation"])(
  "rejects stale evidence after a real lock wait (%s)",
  async (target) => {
    const reader = await connect();
    const writer = await connect();
    try {
      const { actor, decision } = await seedDecision(reader);
      const pid = (await reader.query("SELECT pg_backend_pid() AS id")).rows[0].id;
      if (target === "S2") {
        await reader.query("BEGIN");
        expect(
          await persistCancellationApprovalNeedInTransaction(reader, actor, decision, sources),
        ).toBe("projected");
        await reader.query("COMMIT");
      }
      await reader.query("BEGIN");
      await reader.query("SET LOCAL lock_timeout='3s'");
      await writer.query("BEGIN");
      if (target !== "S2") {
        await writer.query(
          "SELECT id FROM gestoque_stock.reservation_authority_attestations WHERE id=$1 FOR UPDATE",
          [decision.conditionalAttestationId],
        );
      } else {
        await writer.query(
          "SELECT grant_id FROM gestoque_stock.reservation_operational_data_needs WHERE grant_id=$1 FOR UPDATE",
          [decision.grantId],
        );
        await reader.query(
          "UPDATE fixture_parcel SET ends=clock_timestamp()+interval '500 milliseconds'",
        );
      }
      const pending = recordJointCancellationDecisionInTransaction(
        reader,
        actor,
        decision,
        sources,
      );
      try {
        let blocked = false;
        for (let i = 0; i < 100 && !blocked; i++) {
          const wait = await writer.query(
            "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS blocked",
            [pid],
          );
          blocked = wait.rows[0].blocked;
          if (!blocked) await writer.query("SELECT pg_sleep(0.01)");
        }
        expect(blocked).toBe(true);
        if (target === "revocation") {
          await writer.query(
            "UPDATE gestoque_stock.reservation_authority_attestations SET revoked_at=clock_timestamp() WHERE id=$1",
            [decision.conditionalAttestationId],
          );
        } else if (target === "attestation") {
          // Still valid at transaction start, expired by the time this lock is released.
          await writer.query(
            "UPDATE gestoque_stock.reservation_authority_attestations SET valid_until=clock_timestamp() WHERE id=$1",
            [decision.conditionalAttestationId],
          );
        } else {
          await writer.query("SELECT pg_sleep(0.55)");
        }
        await writer.query("COMMIT");
      } finally {
        await writer.query("ROLLBACK");
        expect(await pending).toBeNull();
      }
      await reader.query("COMMIT");
      const result = await reader.query(
        "SELECT 1 FROM gestoque_stock.cancellation_release_authorizations WHERE tenant_id=$1",
        [actor.tenantId],
      );
      expect(result.rowCount).toBe(0);
      const needs = await reader.query(
        "SELECT valid_until FROM gestoque_stock.reservation_operational_data_needs WHERE tenant_id=$1",
        [actor.tenantId],
      );
      expect(needs.rows).toEqual(target === "S2" ? [{ valid_until: null }] : []);
    } finally {
      await Promise.all([reader.end(), writer.end()]);
    }
  },
);

it("projects only the exact PER-005 AG need and rolls it back without authorizing D12", async () => {
  const client = await connect();
  const tenantId = `ci-per005-${randomUUID()}`;
  try {
    await client.query("BEGIN");
    const { actor, key, grantId } = await seed(client, tenantId);
    const project = () => persistCancellationApprovalNeedInTransaction(client, actor, key, sources);
    const stored = async () =>
      (
        await client.query(
          "SELECT grant_id, operation_code, operation_instance_id FROM gestoque_stock.reservation_operational_data_needs WHERE tenant_id=$1",
          [tenantId],
        )
      ).rows;
    expect(await persistCancellationApprovalNeedInTransaction(client, actor, key)).toBeNull();
    await client.query("SAVEPOINT second_tenant");
    const other = await seed(client, `ci-per005-${randomUUID()}`);
    // Same instance, order, item, reservation and line in a different Tenant.
    expect(
      await persistCancellationApprovalNeedInTransaction(client, other.actor, key, sources),
    ).toBeNull();
    expect(
      await persistCancellationApprovalNeedInTransaction(
        client,
        { ...actor, identity: other.actor.identity },
        key,
        sources,
      ),
    ).toBeNull();
    await client.query("ROLLBACK TO second_tenant");
    for (const mismatch of [
      { approvalId: randomUUID() },
      { instanceId: randomUUID() },
      { reservationId: "other" },
      { lineId: "other" },
    ]) {
      expect(
        await persistCancellationApprovalNeedInTransaction(
          client,
          actor,
          { ...key, ...mismatch },
          sources,
        ),
      ).toBeNull();
    }
    const changes: [string, string?][] = [
      ["UPDATE fixture_parcel SET requester=$1::uuid", actor.identity.userId],
      ["UPDATE fixture_parcel SET item='other'"],
      ["UPDATE fixture_parcel SET order_id='other'"],
      ["UPDATE fixture_parcel SET quantity=6"],
      ["UPDATE fixture_parcel SET revoked=now()"],
      ["UPDATE fixture_parcel SET ends=now()-interval '1 minute'"],
      ["UPDATE fixture_parcel SET grant_id=gen_random_uuid()"],
      ["UPDATE gestoque_stock.operation_grants SET revoked_at=now() WHERE id=$1", grantId],
      [
        "UPDATE gestoque_stock.operation_grants SET valid_from=now()-interval '2 hours',valid_until=now()-interval '1 hour' WHERE id=$1",
        grantId,
      ],
      ["UPDATE gestoque_stock.operation_grants SET data_scope='S3' WHERE id=$1", grantId],
      ["UPDATE gestoque_stock.operation_grants SET organizational_scope='E2' WHERE id=$1", grantId],
      ["UPDATE gestoque_stock.operation_grants SET operation_code='PER-004' WHERE id=$1", grantId],
      [
        "UPDATE gestoque_stock.membership_profiles SET profile_code='administrador_tenant' WHERE membership_id=$1",
        actor.membership.id,
      ],
      [
        "UPDATE gestoque_stock.tenant_memberships SET status='inactive' WHERE id=$1",
        actor.membership.id,
      ],
      [
        "UPDATE gestoque_stock.operation_approvals SET revoked_at=now() WHERE id=$1",
        key.approvalId,
      ],
      ["UPDATE gestoque_stock.stock_reservations SET status='closed' WHERE tenant_id=$1", tenantId],
      [
        "UPDATE gestoque_stock.stock_reservation_lines SET released_quantity=6 WHERE tenant_id=$1",
        tenantId,
      ],
      [
        "INSERT INTO gestoque_stock.stock_reservation_events VALUES ($1,'r','changed',2,'corr','l','released',1,now())",
        tenantId,
      ],
      ["DELETE FROM gestoque_stock.reservation_grant_resources WHERE grant_id=$1", grantId],
    ];
    for (const [change, value] of changes) {
      await client.query("SAVEPOINT negative");
      const mutation = await client.query(change, value ? [value] : []);
      expect(mutation.rowCount, change).toBe(1);
      expect(await project(), change).toBeNull();
      expect(await stored()).toEqual([]);
      await client.query("ROLLBACK TO negative");
    }
    expect(await project()).toBe("projected");
    expect(await project()).toBe("projected");
    expect(await stored()).toEqual([
      { grant_id: grantId, operation_code: "PER-005", operation_instance_id: instanceId },
    ]);
    for (const operation of ["PER-005", "M5-D12"]) {
      expect(() => requireOperationAuthorization({ operation, ...key, mode: "human" })).toThrow(
        OperationAuthorizationDenied,
      );
    }
    await client.query("ROLLBACK");
    expect(await stored()).toEqual([]);
  } finally {
    await client.end();
  }
});

it("keeps the approval locked through projection and observes a subsequent revocation", async () => {
  const reader = await connect();
  const writer = await connect();
  try {
    // Immutable contexts require separate tenant IDs for committed two-session fixtures.
    const { actor, key } = await seed(reader, `ci-per005-${randomUUID()}`);
    const project = () => persistCancellationApprovalNeedInTransaction(reader, actor, key, sources);
    const revoke = () =>
      writer.query(
        "UPDATE gestoque_stock.operation_approvals SET revoked_at=clock_timestamp() WHERE id=$1",
        [key.approvalId],
      );
    expect(await project()).toBeNull(); // No transaction to retain the locks.
    await writer.query("SET lock_timeout='250ms'");
    await reader.query("BEGIN");
    expect(await project()).toBe("projected");
    await expect(revoke()).rejects.toMatchObject({ code: "55P03" });
    await reader.query("ROLLBACK");
    expect((await revoke()).rowCount).toBe(1);
    await reader.query("BEGIN");
    expect(await project()).toBeNull();
    await reader.query("ROLLBACK");
  } finally {
    await Promise.all([reader.end(), writer.end()]);
  }
});
