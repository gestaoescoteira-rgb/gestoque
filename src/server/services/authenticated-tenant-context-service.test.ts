import { beforeEach, describe, expect, it, vi } from "vitest";
import { ORDINARY_USER, type RootIdentity } from "@/domain/access/root-identity";
import {
  requireTenantContext,
  resolveAuthenticatedTenantContext,
} from "./authenticated-tenant-context-service";

const mocks = vi.hoisted(() => ({
  authenticateSession: vi.fn(),
  establishAuditedTenantMembership: vi.fn(),
}));

vi.mock("../data/supabase-auth.server", () => ({
  authenticateSession: mocks.authenticateSession,
}));
vi.mock("../data/tenant-membership-postgres.server", () => ({
  establishAuditedTenantMembership: mocks.establishAuditedTenantMembership,
}));

const identity = { kind: ORDINARY_USER, userId: "123e4567-e89b-12d3-a456-426614174000" } as const;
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
  mocks.authenticateSession.mockReset();
  mocks.establishAuditedTenantMembership.mockReset();
});

describe("authenticated Tenant context", () => {
  const root: RootIdentity = { kind: "root", realIdentityId: identity.userId };
  it.each([
    ["platform identity", root],
    ["mixed identity", { ...identity, realIdentityId: root.realIdentityId }],
    ["serialized user", JSON.parse(JSON.stringify(identity))],
    ["client discriminator", { kind: "ordinary-user", userId: identity.userId }],
  ])("rejects a %s before membership resolution and audit", async (_, candidate) => {
    mocks.authenticateSession.mockResolvedValue({ identity: candidate, sessionId: "session" });
    await expect(
      resolveAuthenticatedTenantContext({}, "Bearer valid.token.value", membership.tenantId),
    ).rejects.toThrow("Ordinary user identity required");
    expect(mocks.establishAuditedTenantMembership).not.toHaveBeenCalled();
  });

  it("resolves the requested Tenant only after Supabase authenticates the identity", async () => {
    mocks.authenticateSession.mockResolvedValue({ identity, sessionId: "session" });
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
    ).resolves.toEqual({ kind: expect.any(Symbol), identity, membership, tenantId: "tenant-001" });

    expect(mocks.establishAuditedTenantMembership).toHaveBeenCalledWith(
      expect.any(Object),
      identity.userId,
      "tenant-001",
      "session",
    );
  });

  it("denies global Root and serialized contexts at the ordinary Tenant boundary", async () => {
    const tenant = membership.tenantId;
    expect(() => requireTenantContext({ kind: "root-global", identity: root }, tenant)).toThrow(
      "Authenticated Tenant context required",
    );
    mocks.authenticateSession.mockResolvedValue({ identity, sessionId: "session" });
    mocks.establishAuditedTenantMembership.mockResolvedValue(membership);
    const context = await resolveAuthenticatedTenantContext({}, "Bearer valid.token.value", tenant);
    expect(() => requireTenantContext(JSON.parse(JSON.stringify(context)), tenant)).toThrow(
      "Authenticated Tenant context required",
    );
  });

  it.each([{ identityId: membership.grantedByIdentityId }, { tenantId: "tenant-002" }])(
    "rejects membership inconsistent with the authenticated actor or selection %o",
    async (change) => {
      mocks.authenticateSession.mockResolvedValue({ identity, sessionId: "session" });
      mocks.establishAuditedTenantMembership.mockResolvedValue({ ...membership, ...change });
      await expect(
        resolveAuthenticatedTenantContext({}, "Bearer valid.token.value", membership.tenantId),
      ).rejects.toThrow("Authenticated Tenant context required");
    },
  );

  it("does not query Tenant membership when Supabase rejects the identity", async () => {
    mocks.authenticateSession.mockRejectedValue(new Error("Authentication rejected"));

    await expect(
      resolveAuthenticatedTenantContext({}, "Bearer invalid.token.value", "tenant-001"),
    ).rejects.toThrow("Authentication rejected");

    expect(mocks.establishAuditedTenantMembership).not.toHaveBeenCalled();
  });

  it("does not establish context when no active membership exists", async () => {
    mocks.authenticateSession.mockResolvedValue({ identity, sessionId: "session" });
    mocks.establishAuditedTenantMembership.mockRejectedValue(
      new Error("No unique active Tenant membership exists for this identity"),
    );

    await expect(
      resolveAuthenticatedTenantContext({}, "Bearer valid.token.value", "tenant-001"),
    ).rejects.toThrow("No unique active Tenant membership exists");
  });
});
