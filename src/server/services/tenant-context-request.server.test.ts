import { describe, expect, it, vi } from "vitest";
import { resolveTenantContextFromRequest } from "./tenant-context-request.server";

const mocks = vi.hoisted(() => ({ resolve: vi.fn() }));
vi.mock("./authenticated-tenant-context-service", () => ({
  resolveAuthenticatedTenantContext: mocks.resolve,
}));

describe("Tenant context request boundary", () => {
  it("passes the request credential and requested Tenant to server validation", async () => {
    mocks.resolve.mockResolvedValueOnce({ tenantId: "tenant-a" });
    const request = new Request("https://example.test", {
      headers: { authorization: "Bearer valid.token.value" },
    });
    await expect(resolveTenantContextFromRequest(request, {}, "tenant-a")).resolves.toEqual({
      tenantId: "tenant-a",
    });
    expect(mocks.resolve).toHaveBeenLastCalledWith({}, "Bearer valid.token.value", "tenant-a");
  });

  it("propagates rejection of a request without credentials", async () => {
    mocks.resolve.mockRejectedValueOnce(new Error("Authentication rejected"));
    await expect(
      resolveTenantContextFromRequest(new Request("https://example.test"), {}, "tenant-a"),
    ).rejects.toThrow("Authentication rejected");
    expect(mocks.resolve).toHaveBeenLastCalledWith({}, null, "tenant-a");
  });
});
