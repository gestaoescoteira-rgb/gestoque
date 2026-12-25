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
  operation: "M1-008" | "onboarding_check" | ActivationStep,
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
  async function deny(reason = "invalid_context") {
    const lifecycle = operation !== "M1-008" && operation !== "onboarding_check";
    const audit = await c.query(
      lifecycle
        ? `INSERT INTO gestoque_stock.invited_activation_events
 (actor_id,tenant_id,subject_id,invitation_id,intent_id,operation,result,reason)
 SELECT $1,$2,$3,$4,$5,$7,'denied',$8 WHERE pg_current_xact_id()::text=$6`
        : `INSERT INTO gestoque_stock.invited_membership_events
 (actor_id,tenant_id,subject_id,invitation_id,intent_id,operation,result)
 SELECT $1,$2,$3,$4,$5,$7,'denied' WHERE pg_current_xact_id()::text=$6`,
      lifecycle ? [...values, operation, reason] : [...values, operation],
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

type ActivationStep = "onboarding" | "M1-004" | "first_access_check";
type ActivationDecision = VerifiedOperationEvidence & {
  action: "M1-004";
  subjectId: string;
  invitationId: string;
  intentId: string;
  requirementsId: string;
  proofId: string;
  grantId: string;
  proofUntil: Date;
  principalAdministrator: boolean;
  reason: string;
};

// Only a trusted server adapter can attest the official requirements and
// re-lock the individual decision (including revocation) on first access.
export interface ActivationSource {
  lockRequirements(
    c: Client,
    target: Invitation,
  ): Promise<
    | (Invitation & {
        proofId: string;
        proofUntil: Date;
        identityVerified: boolean;
        requirementsSatisfied: boolean;
        intentCurrent: boolean;
        unblocked: boolean;
      })
    | null
  >;
  lockAuthorization(
    c: Client,
    target: Invitation,
    requirementsId: string,
  ): Promise<ActivationDecision | null>;
}

export async function recordInvitedActivationInTransaction(
  c: Client,
  step: ActivationStep,
  input: Invitation,
  auth: InvitationAuthentication,
  source?: ActivationSource,
) {
  const { target, values, deny, actor, subject, claimed, tenant, invitation, intent } =
    await prepare(c, input, auth, step);
  const activation = step === "M1-004",
    first = step === "first_access_check";
  if (!source || actor !== claimed || (activation ? actor === subject : actor !== subject))
    return deny();
  const req = await source.lockRequirements(c, target);
  if (
    !req ||
    req.subjectIdentityId !== subject ||
    req.tenantId !== tenant ||
    req.invitationId !== invitation ||
    req.intentId !== intent ||
    req.actorIdentityId !== subject ||
    req.identityVerified !== true ||
    req.requirementsSatisfied !== true ||
    req.intentCurrent !== true ||
    req.unblocked !== true ||
    !req.proofId ||
    !Number.isFinite(req.proofUntil?.getTime())
  )
    return deny("requirements_missing");
  const d = step === "onboarding" ? null : await source.lockAuthorization(c, target, req.proofId);
  if (
    step !== "onboarding" &&
    (!d ||
      d.action !== "M1-004" ||
      d.principalAdministrator !== false ||
      d.subjectId !== subject ||
      d.invitationId !== invitation ||
      d.intentId !== intent ||
      d.tenantId !== tenant ||
      d.actorIdentityId === subject ||
      (activation && d.actorIdentityId !== actor) ||
      d.requirementsId !== req.proofId ||
      !d.proofId ||
      !d.grantId ||
      !d.reason?.trim() ||
      !Number.isFinite(d.proofUntil?.getTime()) ||
      !evaluateOperationPolicy({ ...policy, operation: "PER-030" }, d))
  )
    return deny("authorization_missing");
  const result = await c.query(
    `
 WITH authority AS MATERIALIZED (
 SELECT m.valid_from AS starts,m.valid_until AS ends,p.created_at,g.valid_from,g.valid_until
 FROM gestoque_stock.tenant_memberships m
 JOIN gestoque_stock.membership_profiles p ON p.membership_id=m.id
 JOIN gestoque_stock.operation_grants g ON g.membership_profile_id=p.id
 WHERE m.identity_id=$10 AND m.tenant_id=$2 AND m.status='active'
 AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
 AND g.id=$11 AND g.operation_code='PER-030' AND g.organizational_scope='E3'
 AND g.data_scope='S2' AND g.revoked_at IS NULL FOR SHARE OF m,p,g
 ), locked AS MATERIALIZED (
 SELECT e.id, greatest(m.valid_from,a.starts,a.created_at,a.valid_from) AS starts,
 least(m.valid_until,a.ends,a.valid_until,$9::timestamptz,$13::timestamptz,
 o.valid_until,v.valid_until) AS ends
 FROM gestoque_stock.invited_membership_events e
 JOIN gestoque_stock.tenant_memberships m ON m.id=e.membership_id
 JOIN gestoque_stock.institutional_identities s ON s.identity_id=m.identity_id
 LEFT JOIN authority a ON true
 LEFT JOIN gestoque_stock.invited_activation_events o ON o.association_id=e.id
 AND o.operation='onboarding' AND o.requirements_id=$8 AND o.result='success'
 LEFT JOIN gestoque_stock.invited_activation_events v ON v.association_id=e.id
 AND v.operation='M1-004' AND v.result='success'
 WHERE e.operation='M1-008' AND e.result='success' AND e.tenant_id=$2
 AND e.subject_id=$3 AND e.invitation_id=$4 AND e.intent_id=$5
 AND s.origin_tenant_id=$2 AND m.identity_id=$3 AND m.tenant_id=$2
 AND m.granted_by_identity_id=e.actor_id AND m.valid_from IS NOT DISTINCT FROM e.valid_from
 AND m.valid_until IS NOT DISTINCT FROM e.valid_until
 AND (($7='first_access_check' AND m.status='active' AND v.actor_id=$10
       AND v.grant_id=$11 AND v.decision_id=$12 AND v.requirements_id=$8)
 OR ($7<>'first_access_check' AND m.status='inactive' AND m.updated_at=m.created_at AND v.id IS NULL))
 AND ($7='onboarding' OR (a.created_at IS NOT NULL AND o.id IS NOT NULL
 AND $12<>e.proof_id AND $12<>$8 AND NOT EXISTS (
 SELECT FROM gestoque_stock.institutional_invitation_events WHERE proof_id=$12)))
 FOR SHARE OF m
 ), checked AS MATERIALIZED (SELECT locked.*,clock_timestamp() AS at FROM locked)
 INSERT INTO gestoque_stock.invited_activation_events
 (actor_id,tenant_id,subject_id,invitation_id,intent_id,operation,result,reason,occurred_at,
 association_id,requirements_id,decision_id,grant_id,valid_until)
 SELECT $1,$2,$3,$4,$5,$7,'success',$14,at,id,$8,$12,$11,ends FROM checked
 WHERE pg_current_xact_id()::text=$6 AND (starts IS NULL OR starts<=at) AND at<ends
 ON CONFLICT DO NOTHING`,
    [
      ...values,
      step,
      req.proofId,
      req.proofUntil,
      d?.actorIdentityId,
      d?.grantId,
      d?.proofId,
      d?.proofUntil,
      activation ? d?.reason : first ? "prerequisites_verified" : "requirements_verified",
    ],
  );
  return result.rowCount === 1
    ? Object.freeze({ recorded: true, accessGranted: false })
    : deny("invalid_transition_or_evidence");
}
