import { demoIdentity, demoMemberships } from "@/domain/access/demo-access";
import type { TenantMembership, UserIdentity } from "@/domain/access/access";
import { demoTenants } from "@/domain/tenant/demo-tenant";
import type { Tenant } from "@/domain/tenant/tenant";

import { InMemoryTable } from "./in-memory-table";

export interface DevelopmentDatabase {
  readonly tenants: InMemoryTable<Tenant>;
  readonly identities: InMemoryTable<UserIdentity>;
  readonly memberships: InMemoryTable<TenantMembership>;
}

/**
 * Creates an isolated fictional database instance for tests or development.
 * Its fixtures contain only fictional Tenant, identity, and membership data.
 */
export function createDevelopmentDatabase(
  tenants: readonly Tenant[] = demoTenants,
  identities: readonly UserIdentity[] = [demoIdentity],
  memberships: readonly TenantMembership[] = demoMemberships,
): DevelopmentDatabase {
  return {
    tenants: new InMemoryTable(tenants),
    identities: new InMemoryTable(identities),
    memberships: new InMemoryTable(memberships),
  };
}

/**
 * Process-local development database.
 *
 * It is not durable: data can be reset when the server process/isolate restarts.
 * Never use this adapter for real personal, financial, or production data.
 */
export const developmentDatabase = createDevelopmentDatabase();
