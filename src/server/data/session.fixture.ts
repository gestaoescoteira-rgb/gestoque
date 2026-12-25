import { randomUUID } from "node:crypto";

// Unsigned fixture for mocked Supabase responses only.
export function sessionFixture(sub: string, session_id: string | null = randomUUID()) {
  const payload = Buffer.from(JSON.stringify({ sub, session_id })).toString("base64url");
  return "fixture." + payload + ".token";
}
