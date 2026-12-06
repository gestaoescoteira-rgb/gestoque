import { createServerFn } from "@tanstack/react-start";

import {
  getDefaultDemoTenant,
  getDemoTenantById,
  listDemoTenants,
} from "@/server/services/tenant-service";

/**
 * Public development-only read endpoint for the default fictional Tenant.
 * Do not reuse this endpoint for private or real Tenant data without adding
 * the approved authentication and authorization boundary.
 */
export const getDefaultDemoTenantFn = createServerFn({
  method: "GET",
}).handler(async () => getDefaultDemoTenant());

/** Returns the fictional Tenant choices available in the development UI. */
export const listDemoTenantsFn = createServerFn({
  method: "GET",
}).handler(async () => listDemoTenants());

/**
 * Resolves a user-selected fictional Tenant.
 * This endpoint exposes only seeded demonstration records and does not establish
 * an authenticated session, authorization, or production Tenant context.
 */
export const getDemoTenantByIdFn = createServerFn({
  method: "POST",
})
  .inputValidator((data: unknown) => {
    if (
      typeof data !== "object" ||
      data === null ||
      !("tenantId" in data) ||
      typeof data.tenantId !== "string" ||
      !data.tenantId.trim()
    ) {
      throw new Error("A valid fictional Tenant ID is required.");
    }

    return { tenantId: data.tenantId };
  })
  .handler(async ({ data }) => getDemoTenantById(data.tenantId));
