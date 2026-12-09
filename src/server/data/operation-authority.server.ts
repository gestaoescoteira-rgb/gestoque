import type { Client } from "pg";
import { evaluateAuthority, type AuthorityRule } from "@/domain/access/operation-authority";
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
    "SELECT * FROM gestoque_stock.read_authority_evidence($1, $2::uuid)",
    [policy.operation, operationId],
  );
  const first = result.rows[0];
  if (!first || result.rows.some((row) => row.rule_id !== first.rule_id)) return false;
  return evaluateAuthority(
    {
      mode: first.mode,
      minimumApprovals: first.minimum_approvals,
      requiresCondition: first.requires_condition,
    },
    operationId,
    context.tenantId,
    result.rows.flatMap((row) =>
      row.approver_identity_id === null
        ? []
        : [
            {
              identityId: row.approver_identity_id,
              operationId,
              tenantId: context.tenantId,
              authorized: true,
            },
          ],
    ),
    false,
    incompatibleIdentityIds,
  );
}
