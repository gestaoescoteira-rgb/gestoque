import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  establishAuditedTenantMembership,
  findActiveTenantMembership,
} from "./tenant-membership-postgres.server";

const mocks = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock("./postgres.server", () => ({
  withPostgres: (_env: unknown, operation: (client: unknown) => unknown) =>
    operation({ query: mocks.query }),
}));

const identityId = "123e4567-e89b-12d3-a456-426614174000";
const membership = {
  id: "223e4567-e89b-12d3-a456-426614174000",
  identityId,
  tenantId: "tenant-001",
  status: "active" as const,
  validFrom: null,
  validUntil: null,
  grantedByIdentityId: "323e4567-e89b-12d3-a456-426614174000",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

beforeEach(() => mocks.query.mockReset());

describe("persistent Tenant membership lookup", () => {
  it("returns the unique active membership for the authenticated identity and requested Tenant", async () => {
    mocks.query.mockResolvedValue({ rows: [membership] });
    await expect(
      findActiveTenantMembership({}, identityId, "tenant-001", new Date("2026-12-07T00:00:00Z")),
    ).resolves.toEqual(membership);
    expect(mocks.query).toHaveBeenCalledWith(expect.stringContaining("identity_id = $1::uuid"), [
      identityId,
      "tenant-001",
      "2026-12-07T00:00:00.000Z",
    ]);
  });

  it("fails closed when no active or in-force membership exists", async () => {
    mocks.query.mockResolvedValue({ rows: [] });
    await expect(findActiveTenantMembership({}, identityId, "tenant-001")).rejects.toThrow(
      "No unique active Tenant membership exists",
    );
  });

  it("fails closed when the lookup is ambiguous", async () => {
    mocks.query.mockResolvedValue({ rows: [membership, membership] });
    await expect(findActiveTenantMembership({}, identityId, "tenant-001")).rejects.toThrow(
      "No unique active Tenant membership exists",
    );
  });

  it("rejects malformed identity, empty Tenant, and invalid clock before querying", async () => {
    await expect(findActiveTenantMembership({}, "not-a-uuid", "tenant-001")).rejects.toThrow(
      "Tenant membership context is invalid",
    );
    await expect(findActiveTenantMembership({}, identityId, "  ")).rejects.toThrow(
      "Tenant membership context is invalid",
    );
    await expect(
      findActiveTenantMembership({}, identityId, "tenant-001", new Date(Number.NaN)),
    ).rejects.toThrow("Tenant membership context is invalid");
    expect(mocks.query).not.toHaveBeenCalled();
  });

  it("rolls back context establishment when the audit event cannot be written", async () => {
    const auditBinding = { connectionString: "postgresql://fixture-audit" };
    mocks.query.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error("Audit write failed"));
    await expect(
      establishAuditedTenantMembership(
        { AUDIT_HYPERDRIVE: auditBinding },
        identityId,
        "tenant-001",
        membership.id,
      ),
    ).rejects.toThrow("Audit write failed");
    expect(mocks.query).toHaveBeenCalledWith(
      expect.stringContaining("gestoque_stock.establish_authenticated_tenant_context"),
      [identityId, "tenant-001", membership.id],
    );
    expect(mocks.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(mocks.query).not.toHaveBeenCalledWith("COMMIT");
  });
});
