export interface SupabaseAuthEnvironment {
  readonly SUPABASE_URL?: string;
  readonly SUPABASE_PUBLISHABLE_KEY?: string;
}

export interface AuthenticatedIdentity {
  readonly userId: string;
}

/** Validates a bearer token with Supabase Auth; does not grant Tenant access. */
export async function authenticateSupabase(
  env: SupabaseAuthEnvironment,
  authorization: string | null,
  request: typeof fetch = fetch,
): Promise<AuthenticatedIdentity> {
  const token = authorization?.match(
    /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i,
  )?.[1];
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  if (!token || !key?.startsWith("sb_publishable_") || !env.SUPABASE_URL) {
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
  const response = await request(new URL("/auth/v1/user", url), {
    headers: { apikey: key, Authorization: `Bearer ${token}` },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Authentication rejected");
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
  return Object.freeze({ userId: user.id });
}
