import { sessionFixture } from "./session.fixture";
import { describe, expect, it, vi } from "vitest";
import { ORDINARY_USER } from "@/domain/access/root-identity";
import { authenticateSupabase } from "./supabase-auth.server";

const env = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
};

const userId = "12345678-1234-1234-1234-123456789abc";

const token = "Bearer " + sessionFixture(userId);

describe("Supabase identity verification", () => {
  it("returns only the verified identity", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({
        id: userId,
        is_anonymous: false,
        role: "admin",
        user_metadata: { kind: "root", owner: true, profile: "administrador_tenant" },
      }),
    );
    await expect(authenticateSupabase(env, token, request)).resolves.toEqual({
      kind: ORDINARY_USER,
      userId,
    });
    expect(request).toHaveBeenCalledWith(
      new URL("https://example.supabase.co/auth/v1/user"),
      expect.objectContaining({
        headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: token },
        redirect: "error",
      }),
    );
  });

  it("rejects missing or malformed credentials without a network request", async () => {
    const request = vi.fn<typeof fetch>();
    await expect(authenticateSupabase(env, null, request)).rejects.toThrow();
    await expect(authenticateSupabase(env, "Bearer invalid", request)).rejects.toThrow();
    await expect(authenticateSupabase({}, token, request)).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });

  it("rejects an invalid or expired token", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 }));
    await expect(authenticateSupabase(env, token, request)).rejects.toThrow();
  });

  it("rejects sessionless and mismatched subjects even after a provider response", async () => {
    for (const raw of [sessionFixture(userId, null), sessionFixture("other")]) {
      await expect(
        authenticateSupabase(env, "Bearer " + raw, async () =>
          Response.json({ id: userId, is_anonymous: false }),
        ),
      ).rejects.toThrow();
    }
  });
  it("rejects anonymous identities", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ id: userId, is_anonymous: true }));
    await expect(authenticateSupabase(env, token, request)).rejects.toThrow();
  });

  it("fails closed when the provider is unavailable", async () => {
    const request = vi.fn<typeof fetch>().mockRejectedValue(new Error("Network unavailable"));
    await expect(authenticateSupabase(env, token, request)).rejects.toThrow();
  });
});
