import { resolveTenantContextFromRequest } from "./tenant-context-request.server";
import type { SupabaseAuthEnvironment } from "../data/supabase-auth.server";
import type { PostgresEnvironment } from "../data/postgres.server";

export async function handleTenantContextRequest(
  request: Request,
  env: SupabaseAuthEnvironment & PostgresEnvironment,
): Promise<Response> {
  const headers = { "cache-control": "no-store" };
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { ...headers, allow: "POST" } });
  }
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("tenantId" in body) ||
      typeof body.tenantId !== "string" ||
      !body.tenantId.trim()
    ) {
      return new Response(null, { status: 400, headers });
    }
    const context = await resolveTenantContextFromRequest(request, env, body.tenantId);
    return Response.json({ tenantId: context.tenantId }, { headers });
  } catch {
    return new Response(null, { status: 403, headers });
  }
}
