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
  return (await authenticateSession(env, authorization, request)).identity;
}

export async function authenticateSession(
  env: SupabaseAuthEnvironment,
  authorization: string | null,
  request: typeof fetch = fetch,
) {
  const { subject, sessionId } = await authenticateSubject(env, authorization, request);
  const identity = Object.freeze<AuthenticatedIdentity>({ kind: ORDINARY_USER, userId: subject });
  return Object.freeze({ identity, sessionId });
}

/** Verify the account and session before choosing an institutional authority path. */
export async function authenticateSubject(
  env: SupabaseAuthEnvironment,
  authorization: string | null,
  request: typeof fetch = fetch,
) {
  let stage = "AUTH-INPUT";
  try {
    const token = authorization?.match(
      /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i,
    )?.[1];
    if (!token) throw new Error("Authentication unavailable or invalid");
    stage = "AUTH-CONFIG";
    const { key, url } = supabaseEndpoint(env);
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
    // Only inspect the same bearer after Supabase has validated it. GoTrue
    // checks session existence on /user when a session_id is present.
    const payload = token.split(".")[1]!;
    const claims = JSON.parse(atob(payload.replaceAll("-", "+").replaceAll("_", "/"))) as {
      sub?: string;
      session_id?: string;
    };
    if (
      typeof claims.session_id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(claims.session_id) ||
      claims.session_id === "00000000-0000-0000-0000-000000000000" ||
      claims.sub?.toLowerCase() !== user.id.toLowerCase()
    )
      throw new Error("Authentication rejected");
    // PostgreSQL returns UUIDs in lowercase, including in membership and audit records.
    return Object.freeze({
      subject: user.id.toLowerCase(),
      sessionId: claims.session_id.toLowerCase(),
    });
  } catch (error) {
    console.warn("GESTOQUE_F1 " + stage);
    throw error;
  }
}

export function supabaseEndpoint(env: SupabaseAuthEnvironment) {
  const key = env.SUPABASE_PUBLISHABLE_KEY;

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
  return { key, url };
}
