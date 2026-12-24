import { ORDINARY_USER, type OrdinaryUserIdentity } from "@/domain/access/root-identity";

export interface SupabaseAuthEnvironment {
  readonly SUPABASE_URL?: string;
  readonly SUPABASE_PUBLISHABLE_KEY?: string;
}

export type AuthenticatedIdentity = OrdinaryUserIdentity;

/** Validates a bearer token with Supabase Auth; does not grant Tenant access. */
export async function authenticateSupabase(
  env: SupabaseAuthEnvironment,
  authorization: string | null,
  request: typeof fetch = fetch,
): Promise<AuthenticatedIdentity> {
  let stage = "AUTH-INPUT";
  try {
    const token = authorization?.match(
      /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i,
    )?.[1];
    const key = env.SUPABASE_PUBLISHABLE_KEY;
    if (!token) throw new Error("Authentication unavailable or invalid");
    stage = "AUTH-CONFIG";
    if (!key?.startsWith("sb_publishable_") || !env.SUPABASE_URL) {
      throw new Error("Authentication unavailable or invalid");
    }
    const url = new URL(env.SUPABASE_URL);
    if (
      url.protocol !== "https:" ||
      !/^[a-z0-9]+\.supabase\.co$/.test(url.hostname) ||
      url.username ||
      url.password ||
      url.port ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      throw new Error("Invalid authentication configuration");
    }
    stage = "AUTH-FETCH";
    const response = await request(new URL("/auth/v1/user", url), {
      headers: { apikey: key, Authorization: `Bearer ${token}` },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    stage = "AUTH-HTTP";
    if (!response.ok) {
      console.warn("GESTOQUE_F1 AUTH-HTTP " + response.status);
      throw new Error("Authentication rejected");
    }
    stage = "AUTH-RESPONSE";
    const user: unknown = await response.json();
    if (
      typeof user !== "object" ||
      user === null ||
      !("id" in user) ||
      typeof user.id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id) ||
      !("is_anonymous" in user) ||
      user.is_anonymous !== false
    ) {
      throw new Error("Authentication rejected");
    }
    // PostgreSQL returns UUIDs in lowercase, including in membership and audit records.
    return Object.freeze<AuthenticatedIdentity>({
      kind: ORDINARY_USER,
      userId: user.id.toLowerCase(),
    });
  } catch (error) {
    console.warn("GESTOQUE_F1 " + stage);
    throw error;
  }
}
