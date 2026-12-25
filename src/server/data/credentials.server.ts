import {
  authenticateSupabase,
  authenticateSession,
  supabaseEndpoint,
  type SupabaseAuthEnvironment,
} from "./supabase-auth.server";
import { withPostgresTransaction } from "./postgres-transaction.server";
import type { PostgresEnvironment } from "./postgres.server";

type Operation =
  "M1-026" | "M1-027" | "M1-028" | "logout_global" | "logout_others" | "logout_local" | "refresh";
type Outcome = "reserved" | "confirmed" | "denied" | "unconfirmed";
type Session = { access_token: string; refresh_token: string };
type Account = { identityId: string; email: string };

// Internal dependencies, never populated from a request body. The origin
// limiter must run before any account lookup, including unknown recipients.
export interface CredentialServices {
  env: SupabaseAuthEnvironment & PostgresEnvironment;
  allowOrigin(): Promise<boolean>;
  recoveryExpirySeconds: number;
  request?: typeof fetch;
}

const receipt = Object.freeze({ received: true });
async function call(s: CredentialServices, path: string, body?: object, bearer?: string) {
  const { url, key } = supabaseEndpoint(s.env);
  const response = await (s.request ?? fetch)(new URL("/auth/v1/" + path, url), {
    method: path === "user" ? "PUT" : "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(bearer ? { Authorization: bearer } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error("Credential operation unavailable");
  return response;
}
async function audit(
  s: CredentialServices,
  id: string | null,
  op: Operation,
  outcome: Outcome,
  parent: string | null = null,
) {
  return withPostgresTransaction(s.env, async (c) => {
    const result = await c.query(
      `INSERT INTO gestoque_stock.credential_events(identity_id,operation,outcome,parent_id)
 VALUES ($1,$2,$3,$4) RETURNING id`,
      [id, op, outcome, parent],
    );
    return result.rows[0].id as string;
  });
}

async function reserve(
  s: CredentialServices,
  id: string,
  op: "M1-026" | "M1-027" | "M1-028",
  expected?: string,
) {
  return withPostgresTransaction(s.env, async (c) => {
    await c.query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    await c.query("SELECT pg_advisory_xact_lock(hashtextextended('credentials:'||$1,0))", [id]);
    const result = await c.query(
      `WITH instant AS MATERIALIZED(SELECT clock_timestamp() AS at),
 recent AS MATERIALIZED (
 SELECT e.id,e.occurred_at FROM gestoque_stock.credential_events e,instant
 WHERE e.identity_id=$1 AND e.operation='M1-026' AND e.outcome='reserved'
 AND e.occurred_at>at-interval '1 hour')
 INSERT INTO gestoque_stock.credential_events(identity_id,operation,outcome,occurred_at,parent_id)
 SELECT $1,$2,'reserved',at,$3 FROM instant
 WHERE EXISTS(SELECT FROM gestoque_stock.institutional_identities WHERE identity_id=$1)
 AND ($2='M1-028' OR ($2='M1-026' AND (SELECT count(*) FROM recent)<3
 AND NOT EXISTS(SELECT FROM recent WHERE occurred_at>at-interval '5 minutes'))
 OR ($2='M1-027' AND $3=(SELECT id FROM recent ORDER BY occurred_at DESC LIMIT 1)
 AND EXISTS(SELECT FROM recent WHERE id=$3 AND occurred_at>at-interval '30 minutes')))
 ON CONFLICT DO NOTHING RETURNING id`,
      [id, op, expected ?? null],
    );
    return result.rows[0]?.id as string | undefined;
  });
}

async function recipient(s: CredentialServices, email: string) {
  if (
    !Number.isInteger(s.recoveryExpirySeconds) ||
    s.recoveryExpirySeconds <= 0 ||
    s.recoveryExpirySeconds > 1800 ||
    !(await s.allowOrigin())
  )
    return null;
  // This connection must be internal. No Auth table privileges are assigned
  // to the application or audit writer. Ambiguous addresses fail closed.
  return withPostgresTransaction(s.env, async (c) => {
    const result = await c.query<Account>(
      `
      SELECT u.id AS "identityId", u.email FROM auth.users u
      JOIN gestoque_stock.institutional_identities i ON i.identity_id=u.id
      WHERE lower(u.email)=lower($1) AND u.email_confirmed_at IS NOT NULL
        AND u.deleted_at IS NULL AND u.is_anonymous=false LIMIT 2`,
      [email],
    );
    return result.rowCount === 1 ? result.rows[0] : null;
  });
}

export async function requestRecovery(s: CredentialServices, email: string, captcha: string) {
  let id: string | null = null,
    ticket: string | undefined;
  try {
    const account = await recipient(s, email);
    if (account && captcha) {
      id = account.identityId;
      ticket = await reserve(s, id, "M1-026");
      if (ticket) {
        await call(s, "recover", {
          email: account.email,
          gotrue_meta_security: { captcha_token: captcha },
        });
        await audit(s, id, "M1-026", "confirmed", ticket);
        return receipt;
      }
    }
  } catch {
    /* Never expose provider, transport or account lookup errors. */
  }
  try {
    await audit(s, id, "M1-026", ticket ? "unconfirmed" : "denied", ticket);
  } catch {
    /* No external detail. */
  }
  return receipt;
}

async function verifySession(s: CredentialServices, response: Response, id: string) {
  const data: Partial<Session> = await response.json();
  if (
    typeof data.access_token !== "string" ||
    typeof data.refresh_token !== "string" ||
    !data.refresh_token
  )
    throw new Error("Invalid session");
  const auth = await authenticateSession(s.env, "Bearer " + data.access_token, s.request);
  if (auth.identity.userId !== id) throw new Error("Session mismatch");
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    sessionId: auth.sessionId,
  };
}

async function rotate(
  s: CredentialServices,
  id: string,
  sessionId: string,
  refresh: string,
  parent: string,
): Promise<Session> {
  try {
    const next = await verifySession(
      s,
      await call(s, "token?grant_type=refresh_token", { refresh_token: refresh }),
      id,
    );
    if (next.sessionId !== sessionId || next.refresh_token === refresh)
      throw new Error("Session rotation rejected");
    await audit(s, id, "refresh", "confirmed", parent);
    return { access_token: next.access_token, refresh_token: next.refresh_token };
  } catch {
    await audit(s, id, "refresh", "unconfirmed", parent);
    throw new Error("Session rotation unavailable");
  }
}

// Rotate a still-authenticated session without switching account or session.
export async function renewCredentialSession(s: CredentialServices, current: Session) {
  const { identity, sessionId } = await authenticateSession(
    s.env,
    "Bearer " + current.access_token,
    s.request,
  );
  const parent = await audit(s, identity.userId, "refresh", "reserved");
  return rotate(s, identity.userId, sessionId, current.refresh_token, parent);
}

async function invalidate(
  s: CredentialServices,
  id: string,
  token: string,
  scope: "global" | "others" | "local",
  parent: string,
) {
  const op = `logout_${scope}` as const;
  try {
    await call(s, "logout?scope=" + scope, undefined, token);
  } catch {
    await audit(s, id, op, "unconfirmed", parent);
    return false;
  }
  await audit(s, id, op, "confirmed", parent);
  return true;
}

export async function endCredentialSession(
  s: CredentialServices,
  token: string,
  scope: "global" | "others" | "local",
) {
  if (!["global", "others", "local"].includes(scope)) return false;
  const { userId } = await authenticateSupabase(s.env, token, s.request);
  const parent = await audit(s, userId, `logout_${scope}`, "reserved");
  return invalidate(s, userId, token, scope, parent);
}

type Change =
  | { operation: "M1-027"; email: string; otp: string; password: string; captcha: string }
  | {
      operation: "M1-028";
      authorization: string;
      email: string;
      currentPassword: string;
      password: string;
      captcha: string;
    };

export async function changeCredentials(
  s: CredentialServices,
  input: Change,
): Promise<{ completed: true; session?: Session } | { completed: false }> {
  const op = input.operation;
  let id: string | null = null,
    ticket: string | undefined,
    bearer: string | undefined,
    updateAttempted = false;
  try {
    const account = await recipient(s, input.email);
    if (!account || !input.captcha || !input.password) throw new Error();
    id = account.identityId;
    const security = { captcha_token: input.captcha };
    let session: Session & { sessionId: string };
    if (input.operation === "M1-027") {
      const parent = await withPostgresTransaction(
        s.env,
        async (c) =>
          (
            await c.query(
              `
 SELECT e.id FROM gestoque_stock.credential_events e
 WHERE e.identity_id=$1 AND e.operation='M1-026' AND e.outcome='reserved'
 AND e.occurred_at>clock_timestamp()-interval '30 minutes'
 AND EXISTS(SELECT FROM gestoque_stock.credential_events a WHERE a.parent_id=e.id AND a.outcome='confirmed' AND a.operation='M1-026')
 AND NOT EXISTS(SELECT FROM gestoque_stock.credential_events u WHERE u.parent_id=e.id AND u.operation='M1-027')
 ORDER BY e.occurred_at DESC LIMIT 1`,
              [id],
            )
          ).rows[0]?.id,
      );
      if (!parent || !input.otp) throw new Error();
      session = await verifySession(
        s,
        await call(s, "verify", {
          email: account.email,
          type: "recovery",
          token: input.otp,
          gotrue_meta_security: security,
        }),
        id,
      );
      bearer = "Bearer " + session.access_token;
      ticket = await reserve(s, id, op, parent);
    } else {
      if (
        !input.currentPassword ||
        (await authenticateSupabase(s.env, input.authorization, s.request)).userId !== id
      )
        throw new Error();
      ticket = await reserve(s, id, op);
      if (!ticket) throw new Error();
      session = await verifySession(
        s,
        await call(s, "token?grant_type=password", {
          email: account.email,
          password: input.currentPassword,
          gotrue_meta_security: security,
        }),
        id,
      );
      bearer = "Bearer " + session.access_token;
    }
    if (!ticket) throw new Error();
    updateAttempted = true;
    await call(
      s,
      "user",
      {
        password: input.password,
        ...(input.operation === "M1-028" ? { current_password: input.currentPassword } : {}),
      },
      bearer,
    );

    if (!(await invalidate(s, id, bearer, op === "M1-027" ? "global" : "others", ticket)))
      throw new Error();
    if (op === "M1-027") {
      await audit(s, id, op, "confirmed", ticket);
      return { completed: true };
    }
    const fresh = await rotate(s, id, session.sessionId, session.refresh_token, ticket);
    await audit(s, id, op, "confirmed", ticket);
    return { completed: true, session: fresh };
  } catch {
    if (id && bearer) {
      // A lost PUT response may hide a committed password change. Attempt
      // revocation even if the first audit write or the final claim failed.
      const scope = updateAttempted ? "global" : "local";
      const retry = await audit(s, id, `logout_${scope}`, "reserved", ticket).catch(() => null);
      if (retry) await invalidate(s, id, bearer, scope, retry).catch(() => false);
      else await call(s, "logout?scope=" + scope, undefined, bearer).catch(() => undefined);
    }
    await audit(s, id, op, ticket ? "unconfirmed" : "denied", ticket);
    return { completed: false };
  }
}
