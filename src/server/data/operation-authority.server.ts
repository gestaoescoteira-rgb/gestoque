import type { Client } from "pg";
import { evaluateCombinedAuthority, type AuthorityRule } from "@/domain/access/operation-authority";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { setOperationGrantContext } from "./operation-grants.server";

interface AuthorityRow {
  rule_id: string;
  mode: AuthorityRule["mode"];
  minimum_approvals: number;
  requires_condition: boolean;
  approver_identity_id: string | null;
}

/**
 * Internal evidence evaluation, not a complete operation authorization.
 * Caller must resolve resource scope and incompatible identities from locked
 * persisted records. Both modalities require distinct persisted evidence.
 * Database execution privilege remains disabled pending the protected mutation boundary.
 */
export async function hasPersistedAuthorityInTransaction(
  client: Client,
  context: AuthenticatedTenantContext,
  policy: OperationPolicy,
  operationId: string,
  reservation: { readonly id: string; readonly lineId: string; readonly quantity: number },
  incompatibleIdentityIds: readonly string[],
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
  const result = await client.query<AuthorityRow>(
    "SELECT * FROM gestoque_stock.read_exact_reservation_authority($1, $2::uuid, $3, $4, $5::numeric, $6, $7, $8::uuid, $9)",
    parameters,
  );
  const first = result.rows[0];
  if (!first || result.rows.some((row) => row.rule_id !== first.rule_id)) return false;
  const rules = new Map<string, AuthorityRule>();
  const identities = new Set<string>();
  for (const row of result.rows) {
    const key = JSON.stringify([row.mode, row.minimum_approvals, row.requires_condition]);
    rules.set(key, {
      mode: row.mode,
      minimumApprovals: row.minimum_approvals,
      requiresCondition: row.requires_condition,
    });
    if (row.approver_identity_id !== null) identities.add(row.approver_identity_id);
  }
  let conditionVerified = false;
  let exceptionVerified = false;
  if (
    [...rules.values()].some(
      (rule) =>
        rule.mode === "conditional" || rule.mode === "exceptional" || rule.requiresCondition,
    )
  ) {
    const attestations = await client.query<{
      rule_id: string;
      kind: string;
      verifier_identity_id: string;
    }>(
      "SELECT * FROM gestoque_stock.read_verified_authority_attestations($1, $2::uuid, $3, $4, $5::numeric, $6, $7, $8::uuid, $9)",
      parameters,
    );
    const excluded = new Set(
      [...incompatibleIdentityIds, context.identity.userId].map((id) => id.toLowerCase()),
    );
    const verified = (kind: string) =>
      attestations.rows.some(
        (row) =>
          row.rule_id === first.rule_id &&
          row.kind === kind &&
          !!row.verifier_identity_id.trim() &&
          !excluded.has(row.verifier_identity_id.toLowerCase()),
      );
    conditionVerified = verified("conditional");
    exceptionVerified = verified("exceptional");
  }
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
    conditionVerified,
    incompatibleIdentityIds,
    exceptionVerified,
  );
}
