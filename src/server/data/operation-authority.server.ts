import type { Client } from "pg";
import { evaluateCombinedAuthority, type AuthorityRule } from "@/domain/access/operation-authority";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { setOperationGrantContext } from "./operation-grants.server";
import type { ReservationAuthoritySources } from "./reservation-scope-relationships.server";

interface AuthorityAttestation {
  rule_id: string;
  kind: string;
  verifier_identity_id: string;
}

interface AuthorityRow {
  rule_id: string;
  mode: AuthorityRule["mode"];
  minimum_approvals: number;
  requires_condition: boolean;
  approver_identity_id: string | null;
  attestations: AuthorityAttestation[];
}

/**
 * Internal evidence evaluation, not a complete operation authorization.
 * Caller supplies incompatible identities from locked persisted records.
 * The resource, authority context and matching grant are locked in the caller's transaction.
 * Database execution privilege remains disabled pending the protected mutation boundary.
 */
export async function hasPersistedAuthorityInTransaction(
  client: Client,
  context: AuthenticatedTenantContext,
  policy: OperationPolicy,
  operationId: string,
  reservation: { readonly id: string; readonly lineId: string; readonly quantity: number },
  incompatibleIdentityIds: readonly string[],
  sources?: ReservationAuthoritySources,
): Promise<boolean> {
  if (
    !reservation.id.trim() ||
    !reservation.lineId.trim() ||
    !Number.isSafeInteger(reservation.quantity) ||
    reservation.quantity <= 0
  ) {
    return false;
  }
  await setOperationGrantContext(client, context);
  // The active Tenant membership supports E3. S3 also requires an explicit
  // assignment for this operation and line under the same current grant.
  const scopeResult = await client.query<
    Pick<OperationPolicy, "organizationalScope" | "dataScope"> & { grantId: string }
  >(
    `SELECT g.id AS "grantId", g.organizational_scope AS "organizationalScope", g.data_scope AS "dataScope"
     FROM gestoque_stock.reservation_authority_contexts c
     JOIN gestoque_stock.stock_reservations r
       ON r.tenant_id = c.tenant_id AND r.id = c.reservation_id
     JOIN gestoque_stock.stock_reservation_lines l
       ON l.tenant_id = r.tenant_id AND l.reservation_id = r.id AND l.line_id = c.line_id
     JOIN gestoque_stock.reservation_grant_resources x
       ON x.tenant_id = l.tenant_id AND x.reservation_id = l.reservation_id AND x.line_id = l.line_id
     JOIN gestoque_stock.operation_grants g
       ON g.id = x.grant_id AND g.operation_code = c.operation_code
       AND g.organizational_scope = c.organizational_scope AND g.data_scope = c.data_scope
     JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
     JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id AND m.tenant_id = c.tenant_id
     WHERE c.tenant_id = $1 AND c.reservation_id = $2 AND c.line_id = $3
       AND m.id = $4::uuid AND m.identity_id = $5::uuid AND m.status = 'active'
       AND (m.valid_from IS NULL OR m.valid_from <= now())
       AND (m.valid_until IS NULL OR m.valid_until >= now())
       AND c.operation_code = $6 AND c.operation_instance_id = $7::uuid
       AND c.requested_quantity = $8::numeric AND p.profile_code = $9
       AND p.revoked_at IS NULL AND p.created_at <= now()
       AND g.revoked_at IS NULL AND g.valid_from <= now()
       AND (g.valid_until IS NULL OR g.valid_until >= now())
       AND g.organizational_scope = $10 AND g.data_scope = $11
     FOR UPDATE OF r, l
     FOR SHARE OF c, x, g, p, m`,
    [
      context.tenantId,
      reservation.id,
      reservation.lineId,
      context.membership.id,
      context.identity.userId,
      policy.operation,
      operationId,
      reservation.quantity,
      policy.profile,
      policy.organizationalScope,
      policy.dataScope,
    ],
  );
  if (scopeResult.rows.length === 0) return false;
  const line = {
    tenantId: context.tenantId,
    reservationId: reservation.id,
    lineId: reservation.lineId,
  };
  const needsRelationships =
    policy.organizationalScope === "E1" ||
    policy.organizationalScope === "E2" ||
    policy.dataScope === "S1";
  const subject = needsRelationships
    ? await sources?.relationships?.lockReservationRelationships(client, {
        ...line,
        membershipId: context.membership.id,
      })
    : null;
  if (needsRelationships && !subject) return false;

  let verified = false;
  for (const scope of scopeResult.rows) {
    const need =
      scope.dataScope === "S2"
        ? await sources?.operationalNeeds?.lockOperationalDataNeed(client, {
            ...line,
            operation: policy.operation,
            operationId,
            grantId: scope.grantId,
          })
        : null;
    if (scope.dataScope === "S2" && !need) continue;
    const result = await client.query<{ verified: boolean }>(
      `SELECT gestoque_stock.lock_reservation_scope_relationships(
         $1, $2, $3, $4::uuid, $5, $6, $7, $8::uuid, $9::uuid, $10::jsonb, $11::jsonb
       ) AS verified`,
      [
        line.tenantId,
        line.reservationId,
        line.lineId,
        context.membership.id,
        scope.organizationalScope,
        scope.dataScope,
        policy.operation,
        operationId,
        scope.grantId,
        need ?? null,
        subject ?? null,
      ],
    );
    if (result.rows[0]?.verified === true) {
      verified = true;
      break;
    }
  }
  if (!verified) return false;
  // Wait for pending revocations before taking the evidence snapshot. Keep
  // the matching rows locked and exclude approvals inserted after this read.
  const locked = await client.query<{ rule_id: string; approver_identity_id: string }>(
    `SELECT a.rule_id, a.approver_identity_id
     FROM gestoque_stock.operation_authority_rules r
     JOIN gestoque_stock.operation_approvals a ON a.rule_id = r.id
     WHERE r.tenant_id = $1 AND r.operation_code = $2 AND r.revoked_at IS NULL
       AND a.operation_instance_id = $3::uuid AND a.revoked_at IS NULL
       AND a.reservation_context_instance_id = a.operation_instance_id
     ORDER BY r.id, a.id
     FOR SHARE OF r, a`,
    [context.tenantId, policy.operation, operationId],
  );
  if (!locked.rows.length) return false;
  const parameters = [
    policy.operation,
    operationId,
    reservation.id,
    reservation.lineId,
    String(reservation.quantity),
    policy.organizationalScope,
    policy.dataScope,
    context.membership.id,
    policy.profile,
  ];
  // Approvals and attestations must come from the same PostgreSQL statement snapshot.
  const result = await client.query<AuthorityRow>(
    `WITH evidence AS MATERIALIZED (
       SELECT * FROM gestoque_stock.read_exact_reservation_authority(
         $1, $2::uuid, $3, $4, $5::numeric, $6, $7, $8::uuid, $9
       )
     ), verified AS MATERIALIZED (
       SELECT CASE WHEN EXISTS (
         SELECT 1 FROM evidence
         WHERE mode IN ('conditional', 'exceptional') OR requires_condition
       ) THEN COALESCE((
         SELECT jsonb_agg(a) FROM gestoque_stock.read_verified_authority_attestations(
           $1, $2::uuid, $3, $4, $5::numeric, $6, $7, $8::uuid, $9
         ) a
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS attestations
     )
     SELECT evidence.*, verified.attestations FROM evidence CROSS JOIN verified`,
    parameters,
  );
  const first = result.rows[0];
  if (!first || result.rows.some((row) => row.rule_id !== first.rule_id)) return false;
  const lockedApprovers = new Set(
    locked.rows
      .filter((row) => row.rule_id === first.rule_id)
      .map((row) => row.approver_identity_id),
  );
  const rules = new Map<string, AuthorityRule>();
  const identities = new Set<string>();
  for (const row of result.rows) {
    const key = JSON.stringify([row.mode, row.minimum_approvals, row.requires_condition]);
    rules.set(key, {
      mode: row.mode,
      minimumApprovals: row.minimum_approvals,
      requiresCondition: row.requires_condition,
    });
    if (row.approver_identity_id !== null && lockedApprovers.has(row.approver_identity_id)) {
      identities.add(row.approver_identity_id);
    }
  }
  const excludedVerifiers = new Set(
    [...incompatibleIdentityIds, context.identity.userId].map((id) => id.toLowerCase()),
  );
  const verifiedAttestation = (kind: string) =>
    first.attestations.some(
      (row) =>
        row.rule_id === first.rule_id &&
        row.kind === kind &&
        !!row.verifier_identity_id.trim() &&
        !excludedVerifiers.has(row.verifier_identity_id.toLowerCase()),
    );
  return evaluateCombinedAuthority(
    [...rules.values()],
    operationId,
    context.tenantId,
    [...identities].map((identityId) => ({
      identityId,
      operationId,
      tenantId: context.tenantId,
      authorized: true,
    })),
    verifiedAttestation("conditional"),
    incompatibleIdentityIds,
    verifiedAttestation("exceptional"),
  );
}
