import type { Client } from "pg";
import {
  evaluateOperationPolicy,
  type VerifiedOperationEvidence,
} from "@/domain/access/operation-policy";
import { institutionalIdentityParameters } from "./institutional-identity.server";
import { authenticateSupabase } from "./supabase-auth.server";
import type { Invitation, InvitationAuthentication } from "./institutional-invitation.server";

const policy = {
  operation: "PER-031",
  profile: "administrador_tenant",
  organizationalScope: "E3",
  dataScope: "S2",
} as const;

// Only explicit, independently authorized inactive associations for ordinary
// invitees. No principal administrator, activation or change to existing links.
export interface AssociationSource {
  lockDecision(
    c: Client,
    target: Invitation,
  ): Promise<
    | (VerifiedOperationEvidence & {
        action: "M1-008";
        subjectId: string;
        invitationId: string;
        intentId: string;
        proofId: string;
        grantId: string;
        proofUntil: Date;
        status: "inactive";
        validFrom: Date | null;
        validUntil: Date | null;
        principalAdministrator: boolean;
        tenantExists: boolean;
        intentCurrent: boolean;
      })
    | null
  >;
}

async function prepare(
  c: Client,
  input: Invitation,
  auth: InvitationAuthentication,
  operation: "M1-008" | "onboarding_check",
) {
  const [claimed, tenant, subject] = institutionalIdentityParameters(input);
  const invitation = input.invitationId.toLowerCase(),
    intent = input.intentId.toLowerCase();
  const { userId: actor } = await authenticateSupabase(auth.env, auth.authorization, auth.request);
  const {
    rows: [tx],
  } = await c.query(
    `SELECT pg_current_xact_id()::text AS xid,
 pg_advisory_xact_lock(hashtextextended($1,0))
 WHERE current_setting('transaction_isolation')='read committed'`,
    ["invitation:" + invitation],
  );
  if (!tx) throw new Error("Membership transaction required");
  const values = [actor, tenant, subject, invitation, intent, tx.xid];
  const target = Object.freeze({
    actorIdentityId: actor,
    tenantId: tenant,
    subjectIdentityId: subject,
    invitationId: invitation,
    intentId: intent,
  });
  async function deny() {
    const audit = await c.query(
      `INSERT INTO gestoque_stock.invited_membership_events
 (actor_id,tenant_id,subject_id,invitation_id,intent_id,operation,result)
 SELECT $1,$2,$3,$4,$5,$7,'denied' WHERE pg_current_xact_id()::text=$6`,
      [...values, operation],
    );
    if (audit.rowCount !== 1) throw new Error("Membership transaction required");
    return Object.freeze({ recorded: false, accessGranted: false });
  }
  return { target, values, deny, actor, subject, tenant, invitation, intent, claimed };
}

export async function associateInvitedIdentityInTransaction(
  c: Client,
  input: Invitation,
  auth: InvitationAuthentication,
  source?: AssociationSource,
) {
  const { target, values, deny, actor, subject, tenant, invitation, intent, claimed } =
    await prepare(c, input, auth, "M1-008");
  if (!source || actor !== claimed || actor === subject) return deny();
  const e = await source.lockDecision(c, target);
  if (
    !e ||
    e.action !== "M1-008" ||
    e.actorIdentityId !== actor ||
    e.tenantId !== tenant ||
    e.subjectId !== subject ||
    e.invitationId !== invitation ||
    e.intentId !== intent ||
    e.status !== "inactive" ||
    e.principalAdministrator !== false ||
    e.tenantExists !== true ||
    e.intentCurrent !== true ||
    !evaluateOperationPolicy(policy, e)
  )
    return deny();
  const params = [
    ...values,
    e.proofId,
    e.grantId,
    e.proofUntil?.toISOString(),
    e.validFrom?.toISOString() ?? null,
    e.validUntil?.toISOString() ?? null,
  ];
  // Lock the actual grant chain and use a fresh clock after all waits.
  await c.query("SAVEPOINT invited_link");
  const { rowCount } = await c.query(
    `WITH authority AS MATERIALIZED (
 SELECT m.valid_from AS start_at,m.valid_until AS end_at,p.created_at,g.valid_from,g.valid_until
 FROM gestoque_stock.tenant_memberships m
 JOIN gestoque_stock.membership_profiles p ON p.membership_id=m.id
 JOIN gestoque_stock.operation_grants g ON g.membership_profile_id=p.id
 WHERE m.identity_id=$1 AND m.tenant_id=$2 AND m.status='active'
 AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
 AND g.id=$8 AND g.operation_code='PER-031' AND g.organizational_scope='E3'
 AND g.data_scope='S2' AND g.revoked_at IS NULL FOR SHARE OF m,p,g
 ), checked AS MATERIALIZED (
 SELECT authority.*,clock_timestamp() AS at FROM authority
 ), linked AS (
 INSERT INTO gestoque_stock.tenant_memberships
 (identity_id,tenant_id,status,granted_by_identity_id,valid_from,valid_until)
 SELECT $3,$2,'inactive',$1,$10,$11 FROM checked
 WHERE pg_current_xact_id()::text=$6 AND at<$9::timestamptz
 AND at>=greatest(start_at,created_at,valid_from,$10::timestamptz)
 AND at<least(end_at,valid_until,$11::timestamptz,'infinity'::timestamptz)
 AND EXISTS(SELECT FROM gestoque_stock.institutional_invitation_events i
 JOIN gestoque_stock.institutional_identities s ON s.identity_id=i.recipient_id
 WHERE i.accepted_id=$4 AND i.tenant_id=$2 AND i.recipient_id=$3 AND i.intent_id=$5
 AND s.status='pre_registered' AND s.origin_tenant_id=$2)
 AND NOT EXISTS (SELECT FROM gestoque_stock.institutional_invitation_events WHERE invitation_id=$4 AND proof_id=$7)
 ON CONFLICT (identity_id,tenant_id) DO NOTHING RETURNING id
 )
 INSERT INTO gestoque_stock.invited_membership_events
 (actor_id,tenant_id,subject_id,invitation_id,intent_id,operation,result,membership_id,proof_id,grant_id,valid_from,valid_until)
 SELECT $1,$2,$3,$4,$5,'M1-008','success',linked.id,$7,$8,$10,$11 FROM linked CROSS JOIN checked
 WHERE clock_timestamp()<least(end_at,valid_until,$9::timestamptz,$11::timestamptz)`,
    params,
  );
  // A competing insert on the membership unique key may have rolled back
  // after our first check. Discard the new link if its proof expired meanwhile.
  if (rowCount !== 1) await c.query("ROLLBACK TO SAVEPOINT invited_link");
  await c.query("RELEASE SAVEPOINT invited_link");
  return rowCount === 1 ? Object.freeze({ recorded: true, accessGranted: false }) : deny();
}

// Authenticated self-check only. No collection of terms, personal data or
// credentials, no assertion of completed onboarding, no session or activation.
export async function checkInvitedOnboardingInTransaction(
  c: Client,
  input: Invitation,
  auth: InvitationAuthentication,
) {
  const { values, deny, actor, subject, claimed } = await prepare(
    c,
    input,
    auth,
    "onboarding_check",
  );
  if (actor !== claimed || actor !== subject) return deny();
  const { rowCount } = await c.query(
    `WITH locked AS MATERIALIZED (
 SELECT m.id,m.valid_from,m.valid_until FROM gestoque_stock.invited_membership_events e
 JOIN gestoque_stock.tenant_memberships m ON m.id=e.membership_id
 JOIN gestoque_stock.institutional_identities s ON s.identity_id=m.identity_id
 WHERE e.operation='M1-008' AND e.result='success' AND e.tenant_id=$2
 AND e.subject_id=$3 AND e.invitation_id=$4 AND e.intent_id=$5
 AND m.tenant_id=$2 AND m.identity_id=$1 AND m.status='inactive'
 AND m.granted_by_identity_id=e.actor_id
 AND s.status='pre_registered' AND m.updated_at=m.created_at
 AND m.valid_from IS NOT DISTINCT FROM e.valid_from AND m.valid_until IS NOT DISTINCT FROM e.valid_until
 FOR SHARE OF m)
 INSERT INTO gestoque_stock.invited_membership_events
 (actor_id,tenant_id,subject_id,invitation_id,intent_id,operation,result,membership_id)
 SELECT $1,$2,$3,$4,$5,'onboarding_check','success',id FROM locked
 WHERE pg_current_xact_id()::text=$6 AND (valid_from IS NULL OR valid_from<=clock_timestamp())
 AND (valid_until IS NULL OR valid_until>clock_timestamp())`,
    values,
  );
  return rowCount === 1 ? Object.freeze({ recorded: true, accessGranted: false }) : deny();
}
