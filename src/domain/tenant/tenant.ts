/**
 * Domain primitives for the first F1.1 multi-tenancy slice.
 *
 * These types describe the simulated development environment only. They do not
 * provide authentication, server-side authorization, persistence, or a
 * production security boundary.
 */

declare const tenantIdBrand: unique symbol;

export type TenantId = string & {
  readonly [tenantIdBrand]: true;
};

export interface Tenant {
  readonly id: TenantId;
  readonly name: string;
}

export interface TenantContext {
  readonly tenantId: TenantId;
}

/**
 * Keeps the identifier representation opaque. No UUID or database format is
 * assumed because the physical data model is not defined by the source docs.
 */
export function createTenantId(value: string): TenantId {
  if (!value.trim()) {
    throw new Error("Tenant ID is required.");
  }

  return value as TenantId;
}

export function createTenantContext(tenantId: TenantId): TenantContext {
  return Object.freeze({ tenantId });
}

/**
 * Runtime guard for boundaries that may receive untrusted or missing context.
 * A missing context must fail closed rather than return unscoped data.
 */
export function requireTenantContext(context: TenantContext | null | undefined): TenantContext {
  if (!context?.tenantId) {
    throw new Error("Tenant context is required for this operation.");
  }

  return context;
}
