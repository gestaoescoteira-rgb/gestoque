import { describe, expect, it, vi } from "vitest";
import { handleTenantContextRequest } from "./tenant-context-http.server";

const mocks = vi.hoisted(() => ({ resolve: vi.fn() }));
vi.mock("./tenant-context-request.server", () => ({
  resolveTenantContextFromRequest: mocks.resolve,
}));

function request(tenantId: string) {
  return new Request("https://example.test/api/tenant-context", {
    method: "POST",
    headers: { authorization: "Bearer valid.token.value" },
    body: JSON.stringify({ tenantId }),
  });
}

describe("Tenant context HTTP boundary", () => {
  it("returns only the verified Tenant and prevents caching", async () => {
    mocks.resolve.mockResolvedValueOnce({ tenantId: "tenant-a", identity: { userId: "private" } });
    const response = await handleTenantContextRequest(request("tenant-a"), {});
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ tenantId: "tenant-a" });
  });

  it("denies failed membership validation without disclosing details", async () => {
    mocks.resolve.mockRejectedValueOnce(new Error("private details"));
    const response = await handleTenantContextRequest(request("tenant-b"), {});
    expect(response.status).toBe(403);
    expect(await response.text()).toBe("");
  });

  it("rejects invalid input and unsupported methods", async () => {
    expect((await handleTenantContextRequest(request(" "), {})).status).toBe(400);
    const response = await handleTenantContextRequest(new Request("https://example.test"), {});
    expect(response.status).toBe(405);
  });
});
