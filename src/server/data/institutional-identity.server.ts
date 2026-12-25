import type { Client } from "pg";

export interface InstitutionalIdentityRecord {
  readonly identityId: string;
  readonly authProvider: "supabase";
  readonly status:
    "pre_registered" | "active" | "suspended" | "inactivated" | "revalidation_required";
  readonly originTenantId: string;
  readonly origin: "administrative";
  readonly createdByIdentityId: string;
  readonly createdAt: string;
}

export interface InstitutionalIdentityContext {
  readonly actorIdentityId: string;
  readonly tenantId: string;
  readonly subjectIdentityId: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function institutionalIdentityParameters(
  context: InstitutionalIdentityContext,
): [string, string, string] {
  if (
    typeof context.actorIdentityId !== "string" ||
    context.actorIdentityId.length !== 36 ||
    !UUID.test(context.actorIdentityId) ||
    typeof context.subjectIdentityId !== "string" ||
    context.subjectIdentityId.length !== 36 ||
    !UUID.test(context.subjectIdentityId) ||
    typeof context.tenantId !== "string" ||
    context.tenantId.trim() === "" ||
    /\p{Surrogate}/u.test(context.tenantId) ||
    context.tenantId.includes("\0")
  ) {
    throw new Error("Invalid institutional identity context");
  }
  return [
    context.actorIdentityId.toLowerCase(),
    context.tenantId,
    context.subjectIdentityId.toLowerCase(),
  ];
}

const columns = `identity_id::text AS "identityId",
    auth_provider AS "authProvider", COALESCE((
      SELECT m.identity_measure FROM gestoque_stock.tenant_memberships m
      WHERE m.identity_id=$3 AND m.tenant_id=$2
    ), CASE WHEN EXISTS (
      SELECT FROM gestoque_stock.invited_activation_events a
      WHERE a.subject_id=$3 AND a.tenant_id=$2 AND a.operation='M1-004' AND a.result='success'
    ) THEN 'active' ELSE status END) AS status, origin_tenant_id AS "originTenantId",
    origin, created_by_identity_id::text AS "createdByIdentityId",
    created_at::text AS "createdAt"`;

async function execute(
  client: Client,
  operation: "register_institutional_identity" | "consult_institutional_identity",
  context: InstitutionalIdentityContext,
): Promise<InstitutionalIdentityRecord | null> {
  const values = institutionalIdentityParameters(context);
  const result = await client.query<InstitutionalIdentityRecord>(
    `SELECT ${columns} FROM gestoque_stock.${operation}($1::uuid, $2, $3::uuid)`,
    values,
  );
  if (result.rows.length === 0) return null;
  const record = result.rows[0];
  if (
    result.rows.length !== 1 ||
    !record ||
    record.identityId !== values[2] ||
    record.originTenantId !== values[1] ||
    !["pre_registered", "active", "suspended", "inactivated", "revalidation_required"].includes(
      record.status,
    ) ||
    record.authProvider !== "supabase" ||
    record.origin !== "administrative" ||
    (operation === "register_institutional_identity" && record.createdByIdentityId !== values[0])
  ) {
    throw new Error("Invalid institutional identity result");
  }
  return Object.freeze(record);
}

/**
 * Internal transaction primitive for the structural M1-002 increment.
 * Input must come from trusted verification of the actor, target Supabase
 * subject and originating context; this adapter does not verify authority.
 * The ordinary application role has no permission to execute it.
 * A null result is a denial; commit the audit event before reporting it.
 */
export function registerInstitutionalIdentityInTransaction(
  client: Client,
  context: InstitutionalIdentityContext,
): Promise<InstitutionalIdentityRecord | null> {
  return execute(client, "register_institutional_identity", context);
}

/** Internal M1-001 primitive. Neither origin nor successful read grants access. */
export function consultInstitutionalIdentityInTransaction(
  client: Client,
  context: InstitutionalIdentityContext,
): Promise<InstitutionalIdentityRecord | null> {
  return execute(client, "consult_institutional_identity", context);
}
