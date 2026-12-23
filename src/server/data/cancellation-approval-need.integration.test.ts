import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { Client } from "pg";
import { expect, it } from "vitest";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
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
    identity: { userId: row.actor },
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
