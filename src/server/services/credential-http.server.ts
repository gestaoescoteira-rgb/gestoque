import { isIP } from "node:net";
import {
  changeCredentials,
  loginSession,
  endCredentialSession,
  renewCredentialSession,
  requestRecovery,
  type CredentialServices,
} from "../data/credentials.server";
import type { SupabaseAuthEnvironment } from "../data/supabase-auth.server";

type Bindings = SupabaseAuthEnvironment & {
  CREDENTIAL_HYPERDRIVE?: { connectionString: string };
  CREDENTIAL_ORIGIN_LIMIT?: { limit(input: { key: string }): Promise<{ success: boolean }> };
  RECOVERY_EXPIRY_SECONDS?: string;
};

const headers = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
};
function reject(status = 403) {
  return new Response(null, { status, headers });
}

export async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0,
    text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 16384) {
      await reader.cancel();
      throw new Error();
    }
    text += decoder.decode(value, { stream: true });
  }
  const data: unknown = JSON.parse(text + decoder.decode());
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
  return data as Record<string, unknown>;
}

export async function handleCredentialRequest(request: Request, bindings: unknown, ctx: unknown) {
  try {
    if (request.method !== "POST") return reject(405);
    const url = new URL(request.url);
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
    if (!env.CREDENTIAL_HYPERDRIVE?.connectionString || !env.CREDENTIAL_ORIGIN_LIMIT)
      return reject(503);
    // Cloudflare supplies this address. Never use caller-forwarded addresses or identity fields.
    const allowed = await env.CREDENTIAL_ORIGIN_LIMIT.limit({ key: ip });
    if (allowed.success !== true) return reject(429);
    const s: CredentialServices = {
      env: {
        HYPERDRIVE: env.CREDENTIAL_HYPERDRIVE,
        ...(env.SUPABASE_URL ? { SUPABASE_URL: env.SUPABASE_URL } : {}),
        ...(env.SUPABASE_PUBLISHABLE_KEY
          ? { SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY }
          : {}),
      },
      recoveryExpirySeconds: Number(env.RECOVERY_EXPIRY_SECONDS),
      allowOrigin: async () => allowed.success === true,
    };
    const data = await readBody(request);
    const exact = (...keys: string[]) =>
      Object.keys(data).length === keys.length + 1 &&
      keys.every(
        (k) => Object.hasOwn(data, k) && typeof data[k] === "string" && data[k].length > 0,
      );
    const auth = request.headers.get("authorization") ?? "";
    const email = String(data["email"] ?? ""),
      captcha = String(data["captcha"] ?? "");
    switch (data["action"]) {
      case "login": {
        if (!exact("email", "password", "captcha")) return reject(400);
        const session = await loginSession(s, email, String(data["password"]), captcha);
        return session ? Response.json(session, { headers }) : reject();
      }
      case "recover": {
        if (!exact("email", "captcha")) return reject(400);
        const context = ctx as { waitUntil?: (task: Promise<unknown>) => void };
        if (!context?.waitUntil) return reject(503);
        context.waitUntil(requestRecovery(s, email, captcha));
        return Response.json({ received: true }, { status: 202, headers });
      }
      case "reset":
      case "change": {
        const recovery = data["action"] === "reset";
        if (!exact("email", "password", "captcha", recovery ? "otp" : "currentPassword"))
          return reject(400);
        const password = String(data["password"]);
        const result = await changeCredentials(
          s,
          recovery
            ? { operation: "M1-027", email, captcha, password, otp: String(data["otp"]) }
            : {
                operation: "M1-028",
                email,
                captcha,
                password,
                currentPassword: String(data["currentPassword"]),
                authorization: auth,
              },
        );
        return result.completed ? Response.json(result, { headers }) : reject();
      }
      case "refresh": {
        if (!exact("refreshToken") || !/^Bearer [^ ]+$/i.test(auth)) return reject(400);
        const session = await renewCredentialSession(s, {
          access_token: auth.slice(7),
          refresh_token: String(data["refreshToken"]),
        });
        return Response.json(session, { headers });
      }
      case "logout": {
        const scope = data["scope"];
        if (!exact("scope") || (scope !== "local" && scope !== "others" && scope !== "global"))
          return reject(400);
        return (await endCredentialSession(s, auth, scope))
          ? new Response(null, { status: 204, headers })
          : reject();
      }
      default:
        return reject(400);
    }
  } catch {
    return reject();
  }
}
