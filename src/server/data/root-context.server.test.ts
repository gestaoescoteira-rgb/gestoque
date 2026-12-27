import { randomUUID } from "node:crypto";
import { expect, it, vi } from "vitest";
import { requireTenantContext } from "../services/authenticated-tenant-context-service";
import { sessionFixture } from "./session.fixture";
import { checkRootContext } from "./root-context.server";

const query = vi.hoisted(() => vi.fn());
vi.mock("./postgres-transaction.server", () => ({
  withPostgresTransaction: (_env: unknown, fn: (c: unknown) => unknown) => fn({ query }),
}));

it("binds a Root check to the verified session, never to an ordinary membership or caller identity", async () => {
  const subject = randomUUID(),
    sid = randomUUID(),
    receipt = randomUUID();
  const auth = "Bearer " + sessionFixture(subject, sid);
  const env = {
    SUPABASE_URL: "https://fixture.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    ROOT_HYPERDRIVE: { connectionString: "isolated" },
  };
  vi.stubGlobal("fetch", async () => Response.json({ id: subject, is_anonymous: false }));
  try {
    await expect(checkRootContext({}, auth, { kind: "root-global" })).rejects.toThrow(
      "unavailable",
    );
    await expect(
      checkRootContext(env, auth, { kind: "root-tenant", tenantId: " " }),
    ).rejects.toThrow("Invalid Root target");
    expect(query).not.toHaveBeenCalled();
    query
      .mockResolvedValueOnce({ rows: [{ receipt }] })
      .mockResolvedValueOnce({ rows: [{ receipt: null }] });
    const target = { kind: "root-tenant" as const, tenantId: "A", realIdentityId: randomUUID() };
    const decision = await checkRootContext(env, auth, target);
    expect(query).toHaveBeenCalledWith(expect.any(String), [subject, sid, "A"]);
    expect(decision).toEqual({
      kind: "root-tenant",
      identity: { kind: "root", realIdentityId: subject },
      tenantId: "A",
      receipt,
    });
    expect(() => requireTenantContext(decision, "A")).toThrow();
    await expect(checkRootContext(env, auth, { kind: "root-global" })).rejects.toThrow(
      "Root denied",
    );
    expect(query).toHaveBeenLastCalledWith(expect.any(String), [subject, sid, null]);
  } finally {
    vi.unstubAllGlobals();
  }
});
