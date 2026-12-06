import {
  resolveSimulatedTenantContext,
  type SimulatedTenantContext,
} from "@/domain/access/access";
import { demoIdentity } from "@/domain/access/demo-access";
import { createTenantId } from "@/domain/tenant/tenant";

import { developmentDatabase, type DevelopmentDatabase } from "../data/development-database";

/**
 * Resolves a requested fictional Tenant against a server-held demo identity
 * and its explicit fictional memberships. This is not authentication,
 * authorization, session management, or a production security boundary.
 */
export function resolveDemoTenantContext(
  requestedTenantId: string,
  database: DevelopmentDatabase = developmentDatabase,
  now: Date = new Date(),
): SimulatedTenantContext {
  const normalizedTenantId = requestedTenantId.trim();

  if (!normalizedTenantId) {
    throw new Error("Tenant ID is required.");
  }

  const tenantId = createTenantId(normalizedTenantId);
  const tenant = database.tenants.findById(tenantId);

  if (!tenant) {
    throw new Error("The requested fictional Tenant was not found in the database.");
  }

  const identity = database.identities.findById(demoIdentity.id);

  if (!identity) {
    throw new Error("The server-side fictional identity was not found.");
  }

  return resolveSimulatedTenantContext(
    identity,
    tenantId,
    database.memberships.list(),
    now,
  );
}
