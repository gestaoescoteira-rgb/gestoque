import { ORDINARY_USER } from "@/domain/access/root-identity";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client, type QueryResult } from "pg";
import { listMembershipProfiles } from "./membership-profiles.server";
import { findActiveTenantMembership } from "./tenant-membership-postgres.server";

const adminUrl = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const appUrl = "postgresql://gestoque_app:ci_app_only_password@127.0.0.1:5432/gestoque_ci";
const env = { HYPERDRIVE: { connectionString: appUrl } };
const identity = randomUUID();
const actor = { kind: ORDINARY_USER, userId: identity } as const;
const ids = Array.from({ length: 5 }, () => randomUUID());
const tenants = ids.map((id) => "profile-ci-" + id);

async function query(sql: string, values: unknown[] = [], url = adminUrl) {
  if (process.env["TEST_DATABASE_URL"] !== adminUrl)
    throw new Error("Disposable database required");
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    return await client.query(sql, values);
  } finally {
    await client.end();
  }
}

describe("Membership profile PostgreSQL integration", () => {
  beforeAll(async () => {
    for (let i = 0; i < ids.length; i++) {
      await query(
        "INSERT INTO gestoque_stock.tenant_memberships (id, identity_id, tenant_id, status, valid_until, granted_by_identity_id) VALUES ($1,$2,$3,$4,$5,$2)",
        [
          ids[i],
          identity,
          tenants[i],
          i === 2 ? "inactive" : "active",
          i === 3 ? new Date(Date.now() - 60000) : null,
        ],
      );
    }
    for (let i = 0; i < 4; i++) {
      await query(
        "INSERT INTO gestoque_stock.membership_profiles (membership_id, profile_code, granted_by_identity_id) VALUES ($1,$2,$3)",
        [ids[i], i === 0 ? "solicitante" : "administrador_tenant", identity],
      );
    }
    await query(
      "INSERT INTO gestoque_stock.membership_profiles (membership_id, profile_code, granted_by_identity_id, revoked_at) VALUES ($1,'chefe_secao',$2,now())",
      [ids[0], identity],
    );
  });

  afterAll(async () => {
    if (process.env["TEST_DATABASE_URL"] !== adminUrl) return;
    await query(
      "DELETE FROM gestoque_stock.membership_profiles WHERE membership_id = ANY($1::uuid[])",
      [ids],
    );
    await query("DELETE FROM gestoque_stock.tenant_memberships WHERE id = ANY($1::uuid[])", [ids]);
  });

  it("returns only current profiles for the authenticated Tenant", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenants[0]!);
    expect(
      await listMembershipProfiles(env, {
        identity: actor,
        membership,
        tenantId: tenants[0]!,
      }),
    ).toEqual(["solicitante"]);
    expect(
      await listMembershipProfiles(env, {
        identity: actor,
        membership: { ...membership, identityId: randomUUID() },
        tenantId: tenants[0]!,
      }),
    ).toEqual([]);
    expect(
      await listMembershipProfiles(env, {
        identity: actor,
        membership,
        tenantId: tenants[1]!,
      }),
    ).toEqual([]);
  });

  it("excludes profiles if membership expires after BEGIN and before the profile query", async () => {
    const tenantId = tenants[0]!;
    const membership = await findActiveTenantMembership(env, identity, tenantId);
    // Synchronize two real connections without locking the entire profiles table.
    const original: (this: Client, sql: string) => Promise<QueryResult> = Client.prototype.query;
    const begin = vi.spyOn(Client.prototype, "query").mockImplementationOnce(async function (
      this: Client,
      sql: string,
    ) {
      expect(sql).toBe("BEGIN READ ONLY");
      const result = await original.call(this, sql);
      await query(
        "UPDATE gestoque_stock.tenant_memberships SET valid_until=clock_timestamp() WHERE id=$1",
        [membership.id],
      );
      return result;
    });
    try {
      expect(await listMembershipProfiles(env, { identity: actor, membership, tenantId })).toEqual(
        [],
      );
      expect(begin).toHaveBeenCalled();
    } finally {
      begin.mockRestore();
      await query("UPDATE gestoque_stock.tenant_memberships SET valid_until=NULL WHERE id=$1", [
        membership.id,
      ]);
    }
  });

  it("rejects inactive and expired memberships", async () => {
    for (const i of [2, 3]) {
      await expect(findActiveTenantMembership(env, identity, tenants[i]!)).rejects.toThrow();
    }
  });

  it("returns no profiles for an unassigned membership", async () => {
    const membership = await findActiveTenantMembership(env, identity, tenants[4]!);
    expect(
      await listMembershipProfiles(env, {
        identity: actor,
        membership,
        tenantId: tenants[4]!,
      }),
    ).toEqual([]);
  });

  it("blocks unscoped reads and application writes", async () => {
    expect(
      (await query("SELECT * FROM gestoque_stock.membership_profiles", [], appUrl)).rows,
    ).toEqual([]);
    await expect(
      query("UPDATE gestoque_stock.membership_profiles SET revoked_at = now()", [], appUrl),
    ).rejects.toThrow();
  });

  it("rejects duplicate current assignments", async () => {
    await expect(
      query(
        "INSERT INTO gestoque_stock.membership_profiles (membership_id, profile_code, granted_by_identity_id) VALUES ($1,'solicitante',$2)",
        [ids[0], identity],
      ),
    ).rejects.toThrow();
  });
});
