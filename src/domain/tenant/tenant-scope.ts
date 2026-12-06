import { requireTenantContext, type TenantContext, type TenantId } from "./tenant";

export interface TenantScopedRecord {
  readonly tenantId: TenantId;
}

export interface IdentifiableTenantScopedRecord extends TenantScopedRecord {
  readonly id: string;
}

/**
 * In-memory scope helper used by the simulated data layer.
 *
 * This is deliberately not described as a security control: real isolation
 * must also be enforced by the future server/data layer and cannot rely on
 * client-side filtering.
 */
export function listForTenant<T extends TenantScopedRecord>(
  records: readonly T[],
  context: TenantContext | null | undefined,
): T[] {
  const scopedContext = requireTenantContext(context);

  return records.filter((record) => record.tenantId === scopedContext.tenantId);
}

/**
 * Simulates a direct-record lookup without allowing the record identifier to
 * bypass the active Tenant scope. Missing context fails closed.
 */
export function findForTenant<T extends IdentifiableTenantScopedRecord>(
  records: readonly T[],
  recordId: string,
  context: TenantContext | null | undefined,
): T | undefined {
  const scopedContext = requireTenantContext(context);

  return records.find(
    (record) => record.id === recordId && record.tenantId === scopedContext.tenantId,
  );
}

/**
 * Attaches the active Tenant to a new simulated record.
 *
 * The Tenant identifier is supplied by the trusted operation context rather
 * than by the record payload, preventing callers from selecting another
 * Tenant by submitting a tenantId field.
 */
export function attachTenantContext<T extends object>(
  record: T,
  context: TenantContext | null | undefined,
): T & TenantScopedRecord {
  const scopedContext = requireTenantContext(context);

  return Object.freeze({
    ...record,
    tenantId: scopedContext.tenantId,
  });
}
