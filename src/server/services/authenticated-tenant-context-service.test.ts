import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveAuthenticatedTenantContext } from "./authenticated-tenant-context-service";

const mocks = vi.hoisted(() => ({
  authenticateSupabase: vi.fn(),
  establishAuditedTenantMembership: vi.fn(),
}));

vi.mock("../data/supabase-auth.server", () => ({
  authenticateSupabase: mocks.authenticateSupabase,
}));
vi.mock("../data/tenant-membership-postgres.server", () => ({
  establishAuditedTenantMembership: mocks.establishAuditedTenantMembership,
}));

const identity = { userId: "123e4567-e89b-12d3-a456-426614174000" };
const membership = {
  id: "223e4567-e89b-12d3-a456-426614174000",
  identityId: identity.userId,
  tenantId: "tenant-001",
  status: "active" as const,
  validFrom: null,
  validUntil: null,
  grantedByIdentityId: "323e4567-e89b-12d3-a456-426614174000",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

beforeEach(() => {
  mocks.authenticateSupabase.mockReset();
  mocks.establishAuditedTenantMembership.mockReset();
});

describe("authenticated Tenant context", () => {
  it("resolves the requested Tenant only after Supabase authenticates the identity", async () => {
    mocks.authenticateSupabase.mockResolvedValue(identity);
    mocks.establishAuditedTenantMembership.mockResolvedValue(membership);

    await expect(
      resolveAuthenticatedTenantContext(
        {
          SUPABASE_URL: "https://example.supabase.co",
          SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
        },
        "Bearer valid.token.value",
        "tenant-001",
      ),
    ).resolves.toEqual({ identity, membership, tenantId: "tenant-001" });

    expect(mocks.establishAuditedTenantMembership).toHaveBeenCalledWith(
      expect.any(Object),
      identity.userId,
      "tenant-001",
    );
  });

  it("does not query Tenant membership when Supabase rejects the identity", async () => {
    mocks.authenticateSupabase.mockRejectedValue(new Error("Authentication rejected"));

    await expect(
      resolveAuthenticatedTenantContext({}, "Bearer invalid.token.value", "tenant-001"),
    ).rejects.toThrow("Authentication rejected");

    expect(mocks.establishAuditedTenantMembership).not.toHaveBeenCalled();
  });

  it("does not establish context when no active membership exists", async () => {
    mocks.authenticateSupabase.mockResolvedValue(identity);
    mocks.establishAuditedTenantMembership.mockRejectedValue(
      new Error("No unique active Tenant membership exists for this identity"),
    );

    await expect(
      resolveAuthenticatedTenantContext({}, "Bearer valid.token.value", "tenant-001"),
    ).rejects.toThrow("No unique active Tenant membership exists");
  });
});
