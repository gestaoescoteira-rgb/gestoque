import type { Client } from "pg";
import type { VerifiedOperationEvidence } from "@/domain/access/operation-policy";
import {
  recordInvitationInTransaction,
  type InvitationAuthentication,
  type InvitationSource,
} from "./institutional-invitation.server";
import {
  associateInvitedIdentityInTransaction,
  recordInvitedActivationInTransaction,
} from "./invited-membership.server";
import { changeIdentityLifecycleInTransaction } from "./identity-lifecycle.server";
import { authenticateSession } from "./supabase-auth.server";
import { withPostgresTransaction } from "./postgres-transaction.server";
import type { PostgresEnvironment } from "./postgres.server";

type InvitationAction = Parameters<typeof recordInvitationInTransaction>[1];
type Action =
  | InvitationAction
  | "M1-001"
  | "M1-002"
  | "M1-008"
  | "M1-004"
  | "onboarding"
  | "first_access_check"
  | "suspend"
  | "inactivate"
  | "reactivate";
type Act = {
  id: string;
  action: Action;
  tenant_id: string;
  actor_id: string;
  subject_id: string;
  invitation_id: string;
  intent_id: string;
  membership_id: string;
  link_from: string | null;
  link_until: string | null;
  previous_id: string | null;
  valid_from: string;
  deadline: string;
  requirements_id: string;
  authorization: string;
  authority_grant: string;
  authorizer: string;
  resolution_id: string | null;
  purpose: string;
  reason: string;
  address: string | null;
};
type Delivery = {
  address: string;
  invitationId: string;
  secret: string;
  expiresAt: string;
  eventId: string;
};
export type DeliveryBinding = { fetch(request: Request): Promise<Response> };
type Command = {
  reference: string;
  action: string;
  response?: { decision: "accept" | "refuse"; secret: string };
};

async function apply(
  c: Client,
  a: Act,
  auth: InvitationAuthentication,
  command: Command,
  stage: InvitationSource["stageDelivery"],
) {
  const key = {
    actorIdentityId: a.actor_id,
    tenantId: a.tenant_id,
    subjectIdentityId: a.subject_id,
    invitationId: a.invitation_id,
    intentId: a.intent_id,
  };
  const proofUntil = new Date(a.deadline);
  // The restricted function has locked the exact institutional act, active AT
  // profile and scoped grant. Only derive policy inputs from that result.
  const policy: VerifiedOperationEvidence = {
    operation: a.action === "M1-008" ? "PER-031" : "PER-030",
    actorIdentityId: a.authorizer,
    tenantId: a.tenant_id,
    resourceTenantId: a.tenant_id,
    profiles: ["administrador_tenant"],
    permissionGranted: !!a.authority_grant,
    organizationalScope: "E3",
    dataScope: "S2",
    organizationalScopeVerified: true,
    dataScopeVerified: true,
    stateVerified: true,
    authorityVerified: true,
    segregationVerified: a.authorizer !== a.subject_id,
    auditReady: true,
    incompatibleIdentityIds: [a.subject_id],
  };
  const decision = {
    ...policy,
    subjectId: a.subject_id,
    invitationId: a.invitation_id,
    intentId: a.intent_id,
    grantId: a.authority_grant,
    proofUntil,
    principalAdministrator: false,
    reason: a.reason,
  };
  switch (a.action) {
    case "M1-001":
    case "M1-002": {
      const result = await c.query(
        "SELECT identity_id FROM gestoque_stock.scoped_identity_record()",
      );
      if (result.rowCount !== 1) return { recorded: false, accessGranted: false };
      const status = await c.query(
        `SELECT coalesce(m.identity_measure,
 CASE WHEN EXISTS(SELECT FROM gestoque_stock.invited_activation_events WHERE subject_id=$1 AND tenant_id=$2 AND operation='M1-004' AND result='success') THEN 'active' ELSE i.status END) AS status
 FROM gestoque_stock.institutional_identities i LEFT JOIN gestoque_stock.tenant_memberships m ON m.identity_id=i.identity_id AND m.tenant_id=i.origin_tenant_id WHERE i.identity_id=$1 AND i.origin_tenant_id=$2`,
        [a.subject_id, a.tenant_id],
      );
      return { recorded: true, accessGranted: false, status: status.rows[0].status };
    }
    case "M1-008":
      return associateInvitedIdentityInTransaction(c, key, auth, {
        async lockDecision() {
          return {
            ...decision,
            action: "M1-008",
            proofId: a.id,
            status: "inactive",
            validFrom: a.link_from ? new Date(a.link_from) : null,
            validUntil: a.link_until ? new Date(a.link_until) : null,
            tenantExists: true,
            intentCurrent: true,
          };
        },
      });
    case "M1-004":
    case "first_access_check":
    case "onboarding":
      return recordInvitedActivationInTransaction(c, a.action, key, auth, {
        async lockRequirements() {
          return {
            ...key,
            actorIdentityId: a.subject_id,
            proofId: a.requirements_id,
            proofUntil,
            identityVerified: true,
            requirementsSatisfied: true,
            intentCurrent: true,
            unblocked: true,
          };
        },
        async lockAuthorization() {
          return {
            ...decision,
            action: "M1-004",
            proofId: a.authorization,
            requirementsId: a.requirements_id,
          };
        },
      });
    case "suspend":
    case "inactivate":
    case "reactivate": {
      const action = a.action;
      return changeIdentityLifecycleInTransaction(c, key, action, auth, {
        async lockDecision() {
          return {
            ...decision,
            ...key,
            action,
            membershipId: a.membership_id,
            previousId: a.previous_id,
            validFrom: new Date(a.valid_from),
            validUntil: proofUntil,
            causeResolved: !!a.resolution_id,
            proofId: a.id,
          };
        },
      });
    }
    default:
      return recordInvitationInTransaction(
        c,
        a.action,
        key,
        auth,
        {
          async lockCurrent(_client, operation) {
            const proof = {
              ...key,
              proofId: a.id,
              purpose: a.purpose,
              expiresAt: null,
              proofUntil,
              accountEligible: true,
              intentCurrent: true,
              cancelled: false,
            };
            if (a.actor_id === a.subject_id)
              return operation === "M1-021" || operation === "M1-025"
                ? { ...proof, operation, role: "recipient", organization: "E0", data: "S0" }
                : null;
            return operation === "M1-025"
              ? null
              : { ...proof, operation, role: "AT", organization: "E3", data: "S2" };
          },
          ...(stage ? { stageDelivery: stage } : {}),
        },
        command.response,
      );
  }
}

export async function executeIdentityCommand(
  db: PostgresEnvironment,
  auth: InvitationAuthentication,
  command: Command,
  channel?: DeliveryBinding,
) {
  const { identity: actor, sessionId } = await authenticateSession(
    auth.env,
    auth.authorization,
    auth.request,
  );
  const queue: Delivery[] = [];
  const result = await withPostgresTransaction(db, async (c) => {
    await c.query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    if (/^M1-01[2-9]$/.test(command.action)) {
      const { rows } = await c.query<{
        result: { recorded: boolean; accessGranted: false; assignments?: unknown[] };
      }>("SELECT gestoque_stock.manage_access($1,$2,$3,$4) AS result", [
        actor.userId,
        sessionId,
        command.action,
        command.reference,
      ]);
      return rows[0]!.result;
    }
    if (command.action === "M1-009") {
      const link = await c.query("SELECT gestoque_stock.activate_invited_link($1,$2,$3) AS ok", [
        actor.userId,
        command.reference,
        sessionId,
      ]);
      return { recorded: link.rows[0].ok === true, accessGranted: false };
    }
    const opened = await c.query<{ act: Act | null }>(
      "SELECT gestoque_stock.begin_identity_action($1,$2) AS act",
      [actor.userId, command.reference],
    );
    const a = opened.rows[0]?.act;
    if (!a) return { recorded: false, accessGranted: false };
    const current = await c.query("SELECT gestoque_stock.identity_session_current($1) AS ok", [
      sessionId,
    ]);
    const outcome =
      current.rows[0].ok === true && a.action === command.action
        ? await apply(
            c,
            a,
            auth,
            command,
            channel && a.address
              ? async (_c, key, secret, deadline) => {
                  queue.push({
                    address: a.address!,
                    invitationId: key.invitationId,
                    secret,
                    expiresAt: deadline.toISOString(),
                    eventId: a.id,
                  });
                }
              : undefined,
          )
        : { recorded: false, accessGranted: false };
    await c.query("SELECT gestoque_stock.finish_identity_action($1)", [outcome.recorded]);
    return outcome;
  });
  // No provider call until COMMIT. Never return the mechanism or destination
  // to the issuer. Ambiguous delivery requires an authorized rotation.
  const delivery = queue[0];
  if (!result.recorded || !delivery || !channel) return result;
  return withPostgresTransaction(db, async (c) => {
    const locked = await c.query("SELECT gestoque_stock.lock_invitation_delivery($1) AS address", [
      delivery.eventId,
    ]);
    let confirmed = false;
    try {
      if (locked.rows[0].address !== delivery.address) throw new Error("Delivery superseded");
      const res = await channel.fetch(
        new Request("https://delivery.internal/invitation", {
          method: "POST",
          redirect: "error",
          headers: { "content-type": "application/json", "idempotency-key": delivery.eventId },
          body: JSON.stringify(delivery),
          signal: AbortSignal.timeout(5000),
        }),
      );
      confirmed = res.ok;
    } catch {
      confirmed = false;
    }
    await c.query("SELECT gestoque_stock.identity_delivery_result($1,$2)", [
      delivery.eventId,
      confirmed,
    ]);
    return { ...result, deliveryConfirmed: confirmed };
  });
}
