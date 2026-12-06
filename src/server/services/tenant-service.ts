import {
  requireTenantContext,
  type Tenant,
  type TenantContext,
} from "@/domain/tenant/tenant";
import { defaultDemoTenantContext } from "@/domain/tenant/demo-tenant";

import { developmentDatabase, type DevelopmentDatabase } from "../data/development-database";

/**
 * Resolves a Tenant through the simulated server-side data adapter.
 * This is development plumbing, not authentication or authorization.
 */
export function getTenantForContext(
  context: TenantContext | null | undefined,
  database: DevelopmentDatabase = developmentDatabase,
): Tenant {
  const activeContext = requireTenantContext(context);
  const tenant = database.tenants.findById(activeContext.tenantId);

  if (!tenant) {
    throw new Error(
      "The Tenant referenced by the simulated context was not found in the database.",
    );
  }

  return tenant;
}

/** Lists only the fictional Tenant options seeded for the development UI. */
export function listDemoTenants(database: DevelopmentDatabase = developmentDatabase): Tenant[] {
  return database.tenants.list();
}

/**
 * Looks up a fictional Tenant for the development selector.
 *
 * This is a public demonstration lookup only. The supplied identifier is not
 * converted into a TenantContext and must never be treated as authenticated
 * identity, authorization, or an operational Tenant session.
 */
export function getDemoTenantById(
  tenantId: string,
  database: DevelopmentDatabase = developmentDatabase,
): Tenant {
  const requestedId = tenantId.trim();

  if (!requestedId) {
    throw new Error("Tenant ID is required.");
  }

  const tenant = database.tenants.findById(requestedId);

  if (!tenant) {
    throw new Error("The requested fictional Tenant was not found in the database.");
  }

  return tenant;
}

/** Returns the default fictional Tenant used by the development environment. */
export function getDefaultDemoTenant(): Tenant {
  return getTenantForContext(defaultDemoTenantContext);
}
