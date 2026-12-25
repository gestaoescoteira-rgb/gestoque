import type { Client } from "pg";
import {
  institutionalIdentityParameters,
  type InstitutionalIdentityContext,
} from "./institutional-identity.server";

interface Invitation extends InstitutionalIdentityContext {
  readonly invitationId: string;
  // Immutable reference to the proposed purpose, profile, permissions and scopes.
  readonly intentId: string;
}
type Operation = "M1-020" | "M1-025";
type Evidence = Invitation & {
  readonly proofId: string;
  readonly purpose: string;
  readonly expiresAt: Date;
  readonly proofUntil: Date;
  readonly accountEligible: boolean;
  readonly intentCurrent: boolean;
  readonly cancelled: boolean;
} & (
    | { operation: "M1-020"; role: "AT"; organization: "E3"; data: "S2" }
    | { operation: "M1-025"; role: "recipient"; organization: "E0"; data: "S0" }
  );

// Trusted server port only. Lock independent current actor, authority,
// recipient verification, account, cancellation and exact intent evidence
// through commit, including any required dual approval. No production
// issuer or credential is installed. Never derive evidence from an HTTP body.
export interface InvitationSource {
  lockCurrent(
    client: Client,
    operation: Operation,
    input: Readonly<Invitation>,
  ): Promise<Evidence | null>;
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Caller owns a READ COMMITTED transaction and commits denials for audit.
// A recorded acceptance confirms participation only. No activation or link.
export async function recordInvitationInTransaction(
  client: Client,
  operation: Operation,
  input: Invitation,
  source?: InvitationSource,
) {
  const [actor, tenant, subject] = institutionalIdentityParameters(input);
  if (
    !uuid.test(input.invitationId) ||
    !uuid.test(input.intentId) ||
    !["M1-020", "M1-025"].includes(operation)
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
  const accepting = operation === "M1-025";
  // Serialize on the stable invitation before reading any mutable evidence.
  const {
    rows: [tx],
  } = await client.query(
    `SELECT pg_current_xact_id()::text AS xid, pg_advisory_xact_lock(hashtextextended($1,0))
  WHERE current_setting('transaction_isolation')='read committed'`,
    ["invitation:" + invitationId],
  );
  if (!tx) throw new Error("Invitation transaction required");
  const values = [operation, invitationId, tenant, actor, subject, intentId, tx.xid];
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
  if (!source || (accepting && actor !== subject)) return deny();
  const e = await source.lockCurrent(client, operation, key);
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
    e.cancelled !== false ||
    !uuid.test(e.proofId) ||
    !e.purpose?.trim() ||
    !Number.isFinite(e.expiresAt?.getTime()) ||
    !Number.isFinite(e.proofUntil?.getTime()) ||
    (accepting
      ? e.role !== "recipient" || e.organization !== "E0" || e.data !== "S0"
      : e.role !== "AT" || e.organization !== "E3" || e.data !== "S2")
  )
    return deny();

  // Only the already registered, same-origin subset is supported here.
  // Origin is a restriction, never evidence of membership or authority.
  const result = await client.query(
    `
 INSERT INTO gestoque_stock.institutional_invitation_events
 (operation,invitation_id,tenant_id,actor_id,recipient_id,intent_id,result,proof_id,purpose,valid_until,occurred_at)
 WITH instant AS MATERIALIZED (SELECT clock_timestamp() AS at)
 SELECT $1,$2,$3,$4,$5,$6,'success',$8,$9,$10,at FROM instant
 WHERE pg_current_xact_id()::text=$7 AND at < $10::timestamptz AND at < $11::timestamptz
 AND EXISTS(SELECT FROM gestoque_stock.institutional_identities
   WHERE identity_id=$5 AND origin_tenant_id=$3 AND status='pre_registered')
 AND ($1='M1-020' OR EXISTS (
  SELECT FROM gestoque_stock.institutional_invitation_events
  WHERE issued_id=$2 AND tenant_id=$3 AND recipient_id=$5 AND intent_id=$6
    AND purpose=$9 AND valid_until=$10 AND occurred_at<=at))
 ON CONFLICT DO NOTHING`,
    [...values, e.proofId, e.purpose, e.expiresAt, e.proofUntil],
  );
  if (result.rowCount !== 1) return deny();
  return Object.freeze({ recorded: true, accessGranted: false });
}
