import { demoIdentity, demoMemberships } from "@/domain/access/demo-access";
import type { TenantMembership, UserIdentity } from "@/domain/access/access";
import { demoTenants } from "@/domain/tenant/demo-tenant";
import type { Tenant } from "@/domain/tenant/tenant";
import type { Reservation } from "@/domain/stock/reservation";
import type { InventoryCut } from "@/domain/stock/inventory-cut";
import type { ExecutionRecord } from "@/domain/stock/execution-recovery";

import { InMemoryTable } from "./in-memory-table";
import { TenantScopedInMemoryTable } from "./tenant-scoped-in-memory-table";

export interface DevelopmentDatabase {
  readonly tenants: InMemoryTable<Tenant>;
  readonly identities: InMemoryTable<UserIdentity>;
  readonly memberships: InMemoryTable<TenantMembership>;
  readonly reservations: TenantScopedInMemoryTable<Reservation>;
  readonly inventoryCuts: TenantScopedInMemoryTable<InventoryCut>;
  readonly executions: TenantScopedInMemoryTable<ExecutionRecord>;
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
    reservations: new TenantScopedInMemoryTable(new InMemoryTable<Reservation>()),
    inventoryCuts: new TenantScopedInMemoryTable(new InMemoryTable<InventoryCut>()),
    executions: new TenantScopedInMemoryTable(new InMemoryTable<ExecutionRecord>()),
  };
}

/**
 * Process-local development database.
 *
 * It is not durable: data can be reset when the server process/isolate restarts.
 * Never use this adapter for real personal, financial, or production data.
 */
export const developmentDatabase = createDevelopmentDatabase();
