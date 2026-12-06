import { createTenantId } from "@/domain/tenant/tenant";

import type { TenantMembership, UserIdentity } from "./access";

/** Server-side fictional fixture; it does not represent a real authenticated user. */
export const demoIdentity: UserIdentity = Object.freeze({
  id: "user-demo-001",
  displayName: "Identidade fictícia de demonstração",
  status: "active",
});

/** Two explicit fictional memberships demonstrate the approved multi-Tenant concept. */
export const demoMemberships: readonly TenantMembership[] = Object.freeze([
  Object.freeze({
    id: "membership-demo-001",
    userId: demoIdentity.id,
    tenantId: createTenantId("tenant-demo-001"),
    status: "active",
    validFrom: null,
    validUntil: null,
  } satisfies TenantMembership),
  Object.freeze({
    id: "membership-demo-002",
    userId: demoIdentity.id,
    tenantId: createTenantId("tenant-demo-002"),
    status: "active",
    validFrom: null,
    validUntil: null,
  } satisfies TenantMembership),
]);
