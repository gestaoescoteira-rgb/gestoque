import type { Client } from "pg";
import { evaluateCombinedAuthority, type AuthorityRule } from "@/domain/access/operation-authority";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { hasCurrentOperationGrantInTransaction } from "./operation-grants.server";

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
 * persisted records. Conditional and exceptional authority remain closed.
 * Database execution privilege remains disabled until resource binding exists.
 */
export async function hasPersistedAuthorityInTransaction(
  client: Client,
  context: AuthenticatedTenantContext,
  policy: OperationPolicy,
  operationId: string,
  incompatibleIdentityIds: readonly string[],
): Promise<boolean> {
  if (!(await hasCurrentOperationGrantInTransaction(client, context, policy))) return false;
  const result = await client.query<AuthorityRow>(
    "SELECT * FROM gestoque_stock.read_combined_authority_evidence($1, $2::uuid)",
    [policy.operation, operationId],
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
    false,
    incompatibleIdentityIds,
  );
}
