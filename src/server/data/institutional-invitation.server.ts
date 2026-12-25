import type { Client } from "pg";
import { createHash, randomBytes } from "node:crypto";
import { authenticateSupabase, type SupabaseAuthEnvironment } from "./supabase-auth.server";
import {
  institutionalIdentityParameters,
  type InstitutionalIdentityContext,
} from "./institutional-identity.server";

export interface Invitation extends InstitutionalIdentityContext {
  readonly invitationId: string;
  // Immutable, independently verified reference to proposed profile, permissions and scopes.
  readonly intentId: string;
}
type Operation = "M1-020" | "M1-021" | "M1-022" | "M1-023" | "M1-024" | "M1-025";
type Evidence = Invitation & {
  readonly proofId: string;
  readonly purpose: string;
  readonly expiresAt: Date | null;
  readonly proofUntil: Date;
  readonly accountEligible: boolean;
  readonly intentCurrent: boolean;
  readonly cancelled: boolean;
} & (
    | { operation: Exclude<Operation, "M1-025">; role: "AT"; organization: "E3"; data: "S2" }
    | { operation: "M1-021" | "M1-025"; role: "recipient"; organization: "E0"; data: "S0" }
  );

// Trusted ports only. Lock authority, target, account, immutable intention,
// current profile, permissions and scopes through commit, including required
// dual approvals. No production issuer, quota or delivery channel is installed.
export interface InvitationSource {
  lockCurrent(
    client: Client,
    operation: Operation,
    input: Readonly<Invitation>,
  ): Promise<Evidence | null>;
  // Must reserve against approved limits in this transaction, never from caller parameters.
  reserveQuota?(
    client: Client,
    operation: "M1-022" | "M1-023",
    input: Readonly<Invitation>,
  ): Promise<boolean>;
  // Protected transactional staging only. No email or external effects before commit.
  stageDelivery?(
    client: Client,
    input: Readonly<Invitation>,
    secret: string,
    deadline: Date,
  ): Promise<void>;
}
export interface InvitationAuthentication {
  readonly env: SupabaseAuthEnvironment;
  readonly authorization: string | null;
  readonly request?: typeof fetch;
}
type ResponseToInvitation = { readonly decision: "accept" | "refuse"; readonly secret: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const digest = (s: string) => createHash("sha256").update(s).digest();

// Internal only. Caller commits denials and rolls back errors, including a
// failed delivery reservation. No identity, membership or grant is mutated.
export async function recordInvitationInTransaction(
  client: Client,
  operation: Operation,
  input: Invitation,
  auth: InvitationAuthentication,
  source?: InvitationSource,
  response?: ResponseToInvitation,
) {
  const [actor, tenant, subject] = institutionalIdentityParameters(input);
  if (
    !uuid.test(input.invitationId) ||
    !uuid.test(input.intentId) ||
    !["M1-020", "M1-021", "M1-022", "M1-023", "M1-024", "M1-025"].includes(operation)
  )
    throw new Error("Invalid invitation reference");
  const invitationId = input.invitationId.toLowerCase(),
    intentId = input.intentId.toLowerCase();
  const key = Object.freeze({
    invitationId,
    intentId,
    actorIdentityId: actor,
    subjectIdentityId: subject,
    tenantId: tenant,
  });
  const decision = response?.decision,
    secret = response?.secret;
  const identity = await authenticateSupabase(auth.env, auth.authorization, auth.request);
  const {
    rows: [tx],
  } = await client.query(
    `SELECT pg_current_xact_id()::text AS xid, pg_advisory_xact_lock(hashtextextended($1,0))
 WHERE current_setting('transaction_isolation')='read committed'`,
    ["invitation:" + invitationId],
  );
  if (!tx) throw new Error("Invitation transaction required");
  const values = [operation, invitationId, tenant, identity.userId, subject, intentId, tx.xid];
  async function deny() {
    const result = await client.query(
      `INSERT INTO gestoque_stock.institutional_invitation_events
 (operation,invitation_id,tenant_id,actor_id,recipient_id,intent_id,result)
 SELECT $1,$2,$3,$4,$5,$6,'denied' WHERE pg_current_xact_id()::text=$7`,
      values,
    );
    if (result.rowCount !== 1) throw new Error("Invitation transaction required");
    return Object.freeze({ recorded: false, accessGranted: false });
  }
  if (!source || identity.userId !== actor) return deny();
  const e = await source.lockCurrent(client, operation, key);
  const consult = operation === "M1-021",
    reply = operation === "M1-025";
  const rotate = operation === "M1-022" || operation === "M1-023";
  const issue = operation === "M1-020" || rotate;
  if (
    !e ||
    e.operation !== operation ||
    e.invitationId !== invitationId ||
    e.intentId !== intentId ||
    e.actorIdentityId !== actor ||
    e.subjectIdentityId !== subject ||
    e.tenantId !== tenant ||
    e.accountEligible !== true ||
    e.intentCurrent !== true ||
    (!consult && e.cancelled !== false) ||
    !uuid.test(e.proofId) ||
    !e.purpose?.trim() ||
    (e.expiresAt !== null && !Number.isFinite(e.expiresAt?.getTime())) ||
    !Number.isFinite(e.proofUntil?.getTime()) ||
    (e.role === "recipient"
      ? (!reply && !consult) || actor !== subject || e.organization !== "E0" || e.data !== "S0"
      : reply || e.role !== "AT" || e.organization !== "E3" || e.data !== "S2") ||
    (reply &&
      (!secret ||
        !/^[0-9a-f]{64}$/.test(secret) ||
        !(decision === "accept" || decision === "refuse"))) ||
    (issue && !source.stageDelivery)
  )
    return deny();

  const proof = e.proofId,
    purpose = e.purpose,
    until = e.expiresAt?.toISOString() ?? null,
    proofUntil = e.proofUntil.toISOString();
  const mechanism = issue ? randomBytes(32).toString("hex") : null;
  // Reservation and the append are one atomic unit. A refused append rolls
  // back any quota change before writing the denial.
  if (issue) await client.query("SAVEPOINT invitation_delivery");
  if (rotate) {
    if ((await source.reserveQuota?.(client, operation, key)) !== true) {
      await client.query("ROLLBACK TO SAVEPOINT invitation_delivery");
      await client.query("RELEASE SAVEPOINT invitation_delivery");
      return deny();
    }
  }
  const {
    rows: [event],
  } = await client.query<{
    status: string;
    valid_until: Date;
  }>(
    `
 WITH instant AS MATERIALIZED (SELECT clock_timestamp() AS at),
 head AS (
 SELECT h.* FROM gestoque_stock.institutional_invitation_events h
 WHERE h.invitation_id=$2 AND h.tenant_id=$3 AND h.recipient_id=$5 AND h.intent_id=$6
 AND h.result='success' AND h.operation<>'M1-021' AND h.purpose=$9
 AND NOT EXISTS (SELECT FROM gestoque_stock.institutional_invitation_events n
   WHERE n.previous_id=h.id AND n.operation<>'M1-021')
 AND (h.mechanism_hash IS NOT NULL OR h.previous_id IS NOT NULL)
 ), candidate AS (
 SELECT at,h.id,h.operation,h.refused,h.valid_until AS old_end,h.mechanism_hash,h.proof_id,
 CASE WHEN $1 IN ('M1-020','M1-023') THEN least(date_trunc('milliseconds',at)+interval '72 hours',$10::timestamptz)
 ELSE h.valid_until END AS deadline
 FROM instant LEFT JOIN head h ON true
 WHERE pg_current_xact_id()::text=$7 AND at<$11::timestamptz
 AND EXISTS(SELECT FROM gestoque_stock.institutional_identities
  WHERE identity_id=$5 AND origin_tenant_id=$3 AND status='pre_registered')
 ), written AS (
 INSERT INTO gestoque_stock.institutional_invitation_events
 (operation,invitation_id,tenant_id,actor_id,recipient_id,intent_id,result,proof_id,purpose,
 valid_until,occurred_at,previous_id,mechanism_hash,refused)
 SELECT $1,$2,$3,$4,$5,$6,'success',$8,$9,deadline,at,id,$12,$13
 FROM candidate WHERE
 ($1='M1-020' AND id IS NULL AND deadline>at)
 OR (id IS NOT NULL AND $1<>'M1-020' AND
 ($1='M1-021' OR (mechanism_hash IS NOT NULL AND old_end>at
 AND (CASE WHEN $1='M1-023' THEN deadline>old_end AND proof_id<>$8
 ELSE $10 IS NULL OR $10=old_end END)
 AND ($1<>'M1-025' OR mechanism_hash=$14::bytea))))
 ON CONFLICT DO NOTHING RETURNING valid_until)
 SELECT written.valid_until,CASE WHEN candidate.operation='M1-024' THEN 'cancelled'
 WHEN candidate.operation='M1-025' THEN CASE WHEN candidate.refused THEN 'refused' ELSE 'accepted' END
 WHEN candidate.old_end<=candidate.at THEN 'expired' ELSE 'pending' END AS status
 FROM written CROSS JOIN candidate`,
    [
      ...values,
      proof,
      purpose,
      until,
      proofUntil,
      mechanism ? digest(mechanism) : null,
      reply && decision === "refuse",
      reply && secret ? digest(secret) : null,
    ],
  );
  if (issue) {
    try {
      if (event && mechanism)
        await source.stageDelivery!(client, key, mechanism, event.valid_until);
      else await client.query("ROLLBACK TO SAVEPOINT invitation_delivery");
    } catch (error) {
      await client.query("ROLLBACK TO SAVEPOINT invitation_delivery");
      await client.query("RELEASE SAVEPOINT invitation_delivery");
      throw error;
    }
    await client.query("RELEASE SAVEPOINT invitation_delivery");
  }
  if (!event) return deny();
  if (consult)
    return Object.freeze({
      recorded: true,
      accessGranted: false,
      invitation: Object.freeze({
        invitationId,
        tenantId: tenant,
        purpose,
        status: event.status,
        validUntil: event.valid_until.toISOString(),
      }),
    });
  return Object.freeze({ recorded: true, accessGranted: false });
}
