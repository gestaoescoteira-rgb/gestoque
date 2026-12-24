import type { Client } from "pg";
import { evaluateCombinedAuthority, type AuthorityRule } from "@/domain/access/operation-authority";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { setOperationGrantContext } from "./operation-grants.server";
import type { ReservationAuthoritySources } from "./reservation-scope-relationships.server";

interface AuthorityAttestation {
  attestation_id: string;
  rule_id: string;
  kind: string;
  verifier_identity_id: string;
}

interface AuthorityRow {
  approval_id: string | null;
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
 * Requires a fresh statement snapshot after lock waits. A transaction-wide
 * snapshot can miss a new requirement even after locking its parent rule.
 * Database execution privilege remains disabled pending the protected mutation boundary.
 */
export async function hasPersistedAuthorityInTransaction(
  ...args: Parameters<typeof readPersistedAuthorityEvidenceInTransaction>
): Promise<boolean> {
  return (await readPersistedAuthorityEvidenceInTransaction(...args)) !== false;
}

/** Returns the exact evidence used, so a writer can check its deadlines after lock waits. */
export async function readPersistedAuthorityEvidenceInTransaction(
  client: Client,
  context: AuthenticatedTenantContext,
  policy: OperationPolicy,
  operationId: string,
  reservation: { readonly id: string; readonly lineId: string; readonly quantity: number },
  incompatibleIdentityIds: readonly string[],
  sources?: ReservationAuthoritySources,
  requiredEvidence?: {
    readonly approvalId: string;
    readonly grantId: string;
    readonly conditionalAttestationId: string;
  },
): Promise<false | { approvalIds: string[]; attestationIds: string[] }> {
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
    Pick<OperationPolicy, "organizationalScope" | "dataScope"> & {
      grantId: string;
      expires: string | null;
    }
  >(
    `SELECT g.id AS "grantId", g.organizational_scope AS "organizationalScope", g.data_scope AS "dataScope",
            least(g.valid_until, m.valid_until)::text AS expires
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
       AND current_setting('transaction_isolation') IN ('read committed', 'read uncommitted')
       AND m.id = $4::uuid AND m.identity_id = $5::uuid AND m.status = 'active'
       AND (m.valid_from IS NULL OR m.valid_from <= now())
       AND (m.valid_until IS NULL OR m.valid_until >= now())
       AND c.operation_code = $6 AND c.operation_instance_id = $7::uuid
       AND c.requested_quantity = $8::numeric AND p.profile_code = $9
       AND p.revoked_at IS NULL AND p.created_at <= now()
       AND g.revoked_at IS NULL AND g.valid_from <= now()
       AND (g.valid_until IS NULL OR g.valid_until >= now())
       AND g.organizational_scope = $10 AND g.data_scope = $11
     ORDER BY g.id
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

  let scopeDeadline: string | undefined;
  for (const scope of scopeResult.rows) {
    if (requiredEvidence && scope.grantId !== requiredEvidence.grantId) continue;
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
    const result = await client.query<{ deadline: string }>(
      `SELECT least(s.deadline, $12::timestamptz)::text AS deadline
       FROM gestoque_stock.lock_reservation_scope_deadline(
         $1, $2, $3, $4::uuid, $5, $6, $7, $8::uuid, $9::uuid, $10::jsonb, $11::jsonb
       ) AS s(deadline)
       WHERE s.deadline IS NOT NULL AND least(s.deadline, $12::timestamptz) >= clock_timestamp()`,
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
        scope.expires,
      ],
    );
    if (result.rows[0]?.deadline) {
      scopeDeadline = result.rows[0].deadline;
      break;
    }
  }
  if (!scopeDeadline) return false;
  // Only the current rule for this Tenant/operation needs an exclusive row lock.
  // FOR SHARE would allow FK inserts of stricter requirements or newer definitions.
  // Read children in a fresh statement after any wait on the parent.
  const rule = await client.query<{ id: string }>(
    `SELECT id FROM gestoque_stock.operation_authority_rules
     WHERE tenant_id = $1 AND operation_code = $2 AND revoked_at IS NULL
     FOR UPDATE`,
    [context.tenantId, policy.operation],
  );
  const ruleId = rule.rows[0]?.id;
  if (!ruleId) return false;

  const keys = [ruleId, operationId, context.tenantId, reservation.id, reservation.lineId];
  const approvals = await client.query<{ id: string; approver_identity_id: string }>(
    `SELECT a.id, a.approver_identity_id
     FROM gestoque_stock.operation_approvals a
     JOIN gestoque_stock.operation_grants g ON g.id = a.grant_id
     JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
     JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
     JOIN gestoque_stock.reservation_grant_resources x ON x.grant_id = g.id
     WHERE a.rule_id = $1 AND a.operation_instance_id = $2 AND a.revoked_at IS NULL
       AND a.reservation_context_instance_id = a.operation_instance_id
       AND m.tenant_id = $3 AND m.identity_id = a.approver_identity_id
       AND x.tenant_id = $3 AND x.reservation_id = $4 AND x.line_id = $5
     ORDER BY a.id FOR SHARE OF a, g, p, m, x`,
    keys,
  );
  if (!approvals.rows.length) return false;

  // Consume every requirement even for a simple rule with no definitions.
  await client.query(
    `SELECT mode FROM gestoque_stock.operation_authority_requirements
     WHERE rule_id = $1 ORDER BY mode FOR SHARE`,
    [ruleId],
  );
  // Lock all versions when a condition or exception applies: even an older
  // definition can change which version is current. Never lock other rules.
  const attestations = await client.query<{ id: string }>(
    `WITH modes AS (
       SELECT mode, requires_condition FROM gestoque_stock.operation_authority_rules WHERE id = $1
       UNION ALL SELECT mode, requires_condition FROM gestoque_stock.operation_authority_requirements WHERE rule_id = $1
     ), definitions AS MATERIALIZED (
       SELECT id FROM gestoque_stock.authority_evidence_definitions
       WHERE rule_id = $1 AND EXISTS (
         SELECT 1 FROM modes WHERE requires_condition OR mode IN ('conditional', 'exceptional')
       ) ORDER BY id FOR SHARE
     )
     SELECT a.id FROM definitions d
     JOIN gestoque_stock.reservation_authority_attestations a ON a.definition_id = d.id
     JOIN gestoque_stock.authority_verifier_delegations v
       ON v.definition_id = d.id AND v.grant_id = a.verifier_grant_id
     JOIN gestoque_stock.operation_grants g ON g.id = v.grant_id
     JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
     JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
     JOIN gestoque_stock.reservation_grant_resources x ON x.grant_id = g.id
     WHERE a.operation_instance_id = $2 AND a.revoked_at IS NULL
       AND m.tenant_id = $3 AND m.identity_id = a.verified_by_identity_id
       AND x.tenant_id = $3 AND x.reservation_id = $4 AND x.line_id = $5
     ORDER BY a.id FOR SHARE OF a, v, g, p, m, x`,
    keys,
  );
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
    scopeDeadline,
  ];
  // Approvals and attestations must come from the same PostgreSQL statement snapshot.
  const result = await client.query<AuthorityRow>(
    `WITH decision AS MATERIALIZED (SELECT clock_timestamp() AS at),
     evidence AS MATERIALIZED (
       SELECT e.*, a.id AS approval_id FROM gestoque_stock.read_exact_reservation_authority(
         $1, $2::uuid, $3, $4, $5::numeric, $6, $7, $8::uuid, $9
       ) e
       LEFT JOIN gestoque_stock.operation_approvals a ON a.rule_id = e.rule_id
         AND a.operation_instance_id = $2 AND a.approver_identity_id = e.approver_identity_id
       LEFT JOIN gestoque_stock.operation_grants g ON g.id = a.grant_id
       LEFT JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
       LEFT JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
       CROSS JOIN decision d
       WHERE $10::timestamptz >= d.at
         AND (g.valid_until IS NULL OR g.valid_until >= d.at)
         AND (m.valid_until IS NULL OR m.valid_until >= d.at)
     ), verified AS MATERIALIZED (
       SELECT CASE WHEN EXISTS (
         SELECT 1 FROM evidence
         WHERE mode IN ('conditional', 'exceptional') OR requires_condition
       ) THEN COALESCE((
         SELECT jsonb_agg(to_jsonb(a) || jsonb_build_object('attestation_id', t.id)) FROM gestoque_stock.read_verified_authority_attestations(
           $1, $2::uuid, $3, $4, $5::numeric, $6, $7, $8::uuid, $9
         ) a
         JOIN gestoque_stock.reservation_authority_attestations t ON t.definition_id = a.definition_id
           AND t.operation_instance_id = $2 AND t.verified_by_identity_id = a.verifier_identity_id
         JOIN gestoque_stock.authority_verifier_delegations v
           ON v.definition_id = t.definition_id AND v.grant_id = t.verifier_grant_id
         JOIN gestoque_stock.operation_grants g ON g.id = v.grant_id
         JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
         JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
         CROSS JOIN decision d
         WHERE t.valid_until > d.at AND v.valid_until > d.at
           AND (g.valid_until IS NULL OR g.valid_until >= d.at)
           AND (m.valid_until IS NULL OR m.valid_until >= d.at)
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS attestations
     )
     SELECT evidence.*, verified.attestations FROM evidence CROSS JOIN verified`,
    parameters,
  );
  const first = result.rows[0];
  if (!first || result.rows.some((row) => row.rule_id !== ruleId)) return false;
  const lockedApprovers = new Map(approvals.rows.map((row) => [row.id, row.approver_identity_id]));
  const lockedAttestations = new Set(attestations.rows.map((row) => row.id));
  const rules = new Map<string, AuthorityRule>();
  const identities = new Set<string>();
  for (const row of result.rows) {
    const key = JSON.stringify([row.mode, row.minimum_approvals, row.requires_condition]);
    rules.set(key, {
      mode: row.mode,
      minimumApprovals: row.minimum_approvals,
      requiresCondition: row.requires_condition,
    });
    if (row.approver_identity_id !== null) {
      if (!row.approval_id || lockedApprovers.get(row.approval_id) !== row.approver_identity_id)
        return false;
      identities.add(row.approver_identity_id);
    }
  }
  const excludedVerifiers = new Set(
    [...incompatibleIdentityIds, context.identity.userId].map((id) => id.toLowerCase()),
  );
  const verifiedAttestation = (kind: string) =>
    first.attestations.find(
      (row) =>
        row.rule_id === first.rule_id &&
        lockedAttestations.has(row.attestation_id) &&
        row.kind === kind &&
        (!requiredEvidence ||
          kind !== "conditional" ||
          row.attestation_id === requiredEvidence.conditionalAttestationId) &&
        !!row.verifier_identity_id.trim() &&
        !excludedVerifiers.has(row.verifier_identity_id.toLowerCase()),
    );
  // An express joint decision must itself contribute to the evaluated set.
  // Neither an unrelated approval nor a simple-only rule can stand in for it.
  if (
    requiredEvidence &&
    (!result.rows.some(
      (row) =>
        row.approval_id === requiredEvidence.approvalId &&
        row.approver_identity_id === context.identity.userId.toLowerCase(),
    ) ||
      !result.rows.some((row) => row.mode === "conditional" || row.requires_condition) ||
      !verifiedAttestation("conditional"))
  )
    return false;
  const conditional = verifiedAttestation("conditional");
  const exceptional = verifiedAttestation("exceptional");
  const satisfied = evaluateCombinedAuthority(
    [...rules.values()],
    operationId,
    context.tenantId,
    [...identities].map((identityId) => ({
      identityId,
      operationId,
      tenantId: context.tenantId,
      authorized: true,
    })),
    !!conditional,
    incompatibleIdentityIds,
    !!exceptional,
  );
  if (!satisfied) return false;
  const attestationIds: string[] = [];
  if (
    conditional &&
    result.rows.some((row) => row.mode === "conditional" || row.requires_condition)
  )
    attestationIds.push(conditional.attestation_id);
  if (exceptional && result.rows.some((row) => row.mode === "exceptional"))
    attestationIds.push(exceptional.attestation_id);
  return {
    approvalIds: [
      ...new Set(result.rows.flatMap((row) => (row.approval_id ? [row.approval_id] : []))),
    ],
    attestationIds,
  };
}
