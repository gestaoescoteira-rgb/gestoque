import { resolveAuthenticatedTenantContext } from "./authenticated-tenant-context-service";
import type { SupabaseAuthEnvironment } from "../data/supabase-auth.server";
import type { PostgresEnvironment } from "../data/postgres.server";

/** Request boundary for membership verification only, not operation authorization. */
export async function resolveTenantContextFromRequest(
  request: Request,
  env: SupabaseAuthEnvironment & PostgresEnvironment,
  requestedTenantId: string,
) {
  return resolveAuthenticatedTenantContext(
    env,
    request.headers.get("authorization"),
    requestedTenantId,
  );
}
