import type { Client } from "pg";
import {
  evaluateOperationPolicy,
  type VerifiedOperationEvidence,
} from "@/domain/access/operation-policy";
import {
  institutionalIdentityParameters,
  type InstitutionalIdentityContext,
} from "./institutional-identity.server";
import type { InvitationAuthentication } from "./institutional-invitation.server";
import { authenticateSupabase } from "./supabase-auth.server";

type Action = "suspend" | "inactivate" | "reactivate";
type Target = InstitutionalIdentityContext & {
  readonly action: Action;
  readonly membershipId: string;
  readonly previousId: string | null;
};
export interface LifecycleSource {
  // Trusted server evidence only. Lock the exact decision through commit.
  lockDecision(
    c: Client,
    target: Readonly<Target>,
  ): Promise<
    | (VerifiedOperationEvidence &
        Target & {
          proofId: string;
          grantId: string;
          validFrom: Date;
          validUntil: Date;
          reason: string;
          principalAdministrator: boolean;
          causeResolved: boolean;
        })
    | null
  >;
}

export async function changeIdentityLifecycleInTransaction(
  c: Client,
  input: InstitutionalIdentityContext,
  action: Action,
  auth: InvitationAuthentication,
  source?: LifecycleSource,
) {
  const [claimed, tenant, subject] = institutionalIdentityParameters(input);
  const { userId: actor } = await authenticateSupabase(auth.env, auth.authorization, auth.request);
  const {
    rows: [tx],
  } = await c.query(
    "SELECT pg_current_xact_id()::text AS xid WHERE current_setting('transaction_isolation')='read committed'",
  );
  if (!tx) throw new Error("Lifecycle transaction required");
  const values = [actor, tenant, subject, action, tx.xid];
  async function deny(reason: string) {
    const result = await c.query(
      `INSERT INTO gestoque_stock.identity_lifecycle_events
 (actor_id,tenant_id,subject_id,action,result,reason)
 SELECT $1,$2,$3,$4,'denied',$6 WHERE pg_current_xact_id()::text=$5`,
      [...values, reason],
    );
    if (result.rowCount !== 1) throw new Error("Lifecycle transaction required");
    return Object.freeze({ recorded: false, accessGranted: false });
  }
  if (!source || claimed !== actor || subject === actor) return deny("invalid_context");
  // Stable order even for two administrators acting on one another.
  const links = await c.query(
    `SELECT id,identity_id,status,identity_measure FROM gestoque_stock.tenant_memberships
 WHERE tenant_id=$1 AND identity_id IN ($2,$3) ORDER BY id FOR UPDATE`,
    [tenant, actor, subject],
  );
  const link = links.rows.find((row) => row.identity_id === subject);
  const admin = links.rows.find((row) => row.identity_id === actor);
  if (!link || admin?.status !== "active") return deny("missing_membership");
  const restore = action === "reactivate";
  const blocked = link.identity_measure === "suspended" || link.identity_measure === "inactivated";
  if (restore ? !blocked : blocked || link.status !== "active") return deny("invalid_transition");
  const {
    rows: [head],
  } = await c.query(
    `SELECT e.id FROM gestoque_stock.identity_lifecycle_events e
 WHERE e.membership_id=$1 AND e.result='success' AND NOT EXISTS
 (SELECT FROM gestoque_stock.identity_lifecycle_events n WHERE n.previous_id=e.id)`,
    [link.id],
  );
  const target = Object.freeze({
    actorIdentityId: actor,
    tenantId: tenant,
    subjectIdentityId: subject,
    action,
    membershipId: link.id,
    previousId: head?.id ?? null,
  });
  const d = await source.lockDecision(c, target);
  if (
    !d ||
    d.action !== action ||
    d.actorIdentityId !== actor ||
    d.subjectIdentityId !== subject ||
    d.tenantId !== tenant ||
    d.membershipId !== link.id ||
    d.previousId !== target.previousId ||
    d.principalAdministrator !== false ||
    !d.proofId ||
    !d.grantId ||
    !d.reason?.trim() ||
    !Number.isFinite(d.validFrom?.getTime()) ||
    !Number.isFinite(d.validUntil?.getTime()) ||
    (restore && (!head || d.causeResolved !== true)) ||
    !evaluateOperationPolicy(
      {
        operation: "PER-030",
        profile: "administrador_tenant",
        organizationalScope: "E3",
        dataScope: "S2",
      },
      d,
    )
  )
    return deny("invalid_decision");

  // Lock existing profiles before checking the final time. Detaching each
  // profile also invalidates its entire grant chain, including future grants.
  await c.query(
    `SELECT id FROM gestoque_stock.membership_profiles
 WHERE membership_id=$1 AND revoked_at IS NULL ORDER BY id FOR UPDATE`,
    [link.id],
  );
  const result = await c.query(
    `
 WITH authority AS MATERIALIZED (
 SELECT m.valid_from,m.valid_until,p.created_at,g.valid_from AS starts,g.valid_until AS ends
 FROM gestoque_stock.tenant_memberships m
 JOIN gestoque_stock.membership_profiles p ON p.membership_id=m.id
 JOIN gestoque_stock.operation_grants g ON g.membership_profile_id=p.id
 WHERE m.identity_id=$1 AND m.tenant_id=$2 AND m.status='active'
 AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
 AND g.id=$6 AND g.operation_code='PER-030' AND g.organizational_scope='E3'
 AND g.data_scope='S2' AND g.revoked_at IS NULL FOR SHARE OF p,g
 ), checked AS MATERIALIZED (SELECT authority.*,clock_timestamp() AS at FROM authority),
 event AS (
 INSERT INTO gestoque_stock.identity_lifecycle_events
 (actor_id,tenant_id,subject_id,action,occurred_at,result,reason,membership_id,previous_id,proof_id,grant_id)
 SELECT $1,$2,$3,$4,at,'success',$7,$8,$9,$10,$6 FROM checked
 WHERE pg_current_xact_id()::text=$5 AND at>=greatest(valid_from,created_at,starts,$11::timestamptz)
 AND at<least(valid_until,ends,$12::timestamptz)
 AND EXISTS(SELECT FROM gestoque_stock.institutional_identities WHERE identity_id=$3)
 ON CONFLICT DO NOTHING RETURNING membership_id,occurred_at
 ), revoke_profiles AS (
 UPDATE gestoque_stock.membership_profiles p SET revoked_at=greatest(e.occurred_at,p.created_at)
 FROM event e WHERE p.membership_id=e.membership_id AND p.revoked_at IS NULL
 )
 UPDATE gestoque_stock.tenant_memberships m SET status='inactive',identity_measure=$13,
 sessions_invalidated_at=CASE WHEN $4='reactivate' THEN m.sessions_invalidated_at ELSE e.occurred_at END,
 updated_at=e.occurred_at
 FROM event e WHERE m.id=e.membership_id`,
    [
      ...values,
      d.grantId,
      d.reason,
      link.id,
      target.previousId,
      d.proofId,
      d.validFrom,
      d.validUntil,
      restore ? "revalidation_required" : action === "suspend" ? "suspended" : "inactivated",
    ],
  );
  return result.rowCount === 1
    ? Object.freeze({ recorded: true, accessGranted: false })
    : deny("stale_or_reused_evidence");
}
