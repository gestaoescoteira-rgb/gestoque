import { isIP } from "node:net";
import { executeIdentityCommand, type DeliveryBinding } from "../data/identity-decisions.server";
import type { SupabaseAuthEnvironment } from "../data/supabase-auth.server";
import { readBody } from "./credential-http.server";

type Bindings = SupabaseAuthEnvironment & {
  IDENTITY_HYPERDRIVE?: { connectionString: string };
  INVITATION_DELIVERY?: DeliveryBinding;
  INVITATION_DELIVERY_KEY?: string;
  CREDENTIAL_ORIGIN_LIMIT?: { limit(input: { key: string }): Promise<{ success: boolean }> };
};

export async function handleIdentityRequest(request: Request, bindings: unknown) {
  const headers = { "cache-control": "no-store", "referrer-policy": "no-referrer" };
  const reject = (status = 403) => new Response(null, { status, headers });
  try {
    const url = new URL(request.url);
    if (request.method !== "POST") return reject(405);
    if (
      url.protocol !== "https:" ||
      url.search ||
      request.headers.get("origin") !== url.origin ||
      request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
        "application/json"
    )
      return reject();
    const env = bindings as Bindings;
    const ip = request.headers.get("CF-Connecting-IP");
    if (!ip || !isIP(ip) || request.headers.has("CF-Worker")) return reject();
    if (!env.IDENTITY_HYPERDRIVE?.connectionString || !env.CREDENTIAL_ORIGIN_LIMIT)
      return reject(503);
    if ((await env.CREDENTIAL_ORIGIN_LIMIT.limit({ key: ip })).success !== true) return reject(429);
    const body = await readBody(request);
    const { reference, action, decision, secret } = body;
    if (
      typeof reference !== "string" ||
      !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(reference) ||
      typeof action !== "string" ||
      Object.keys(body).length !== (action === "M1-025" ? 4 : 2)
    )
      return reject(400);
    const response =
      action === "M1-025" &&
      (decision === "accept" || decision === "refuse") &&
      typeof secret === "string"
        ? ({ decision, secret } as const)
        : undefined;
    if (action === "M1-025" && !response) return reject(400);
    const result = await executeIdentityCommand(
      { HYPERDRIVE: env.IDENTITY_HYPERDRIVE },
      { env, authorization: request.headers.get("authorization") },
      { reference, action, ...(response ? { response } : {}) },
      env.INVITATION_DELIVERY,
      env.INVITATION_DELIVERY_KEY,
    );
    return result.recorded ? Response.json(result, { headers }) : reject();
  } catch {
    return reject();
  }
}
