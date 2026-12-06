import { describe, expect, it } from "vitest";

import { createTenantContext, createTenantId } from "@/domain/tenant/tenant";
import { demoTenant, demoTenants, secondDemoTenant } from "@/domain/tenant/demo-tenant";

import { createDevelopmentDatabase } from "../data/development-database";
import { getDemoTenantById, getTenantForContext, listDemoTenants } from "./tenant-service";

describe("simulated Tenant service", () => {
  it("resolves a Tenant from an explicit simulated context", () => {
    const database = createDevelopmentDatabase();

    expect(getTenantForContext(createTenantContext(demoTenant.id), database)).toEqual(demoTenant);
  });

  it("lists only the fictional Tenant options seeded for development", () => {
    const database = createDevelopmentDatabase();

    expect(listDemoTenants(database)).toEqual(demoTenants);
    expect(listDemoTenants(database)).toHaveLength(2);
  });

  it("resolves either fictional Tenant selected by its identifier without creating an operational context", () => {
    const database = createDevelopmentDatabase();

    expect(getDemoTenantById(demoTenant.id, database)).toEqual(demoTenant);
    expect(getDemoTenantById(secondDemoTenant.id, database)).toEqual(secondDemoTenant);
  });

  it("does not resolve a Tenant that is absent from the database", () => {
    const database = createDevelopmentDatabase([]);

    expect(() => getTenantForContext(createTenantContext(demoTenant.id), database)).toThrow(
      "The Tenant referenced by the simulated context was not found in the database.",
    );
  });

  it("fails closed when the Tenant context is missing", () => {
    const database = createDevelopmentDatabase();

    expect(() => getTenantForContext(undefined, database)).toThrow(
      "Tenant context is required for this operation.",
    );
  });

  it("rejects an empty Tenant identifier in the demonstration lookup", () => {
    const database = createDevelopmentDatabase();

    expect(() => getDemoTenantById("   ", database)).toThrow("Tenant ID is required.");
  });

  it("does not substitute a different Tenant when the requested ID is unknown", () => {
    const database = createDevelopmentDatabase();

    expect(() =>
      getTenantForContext(createTenantContext(createTenantId("tenant-not-seeded")), database),
    ).toThrow("The Tenant referenced by the simulated context was not found in the database.");
    expect(() => getDemoTenantById("tenant-not-seeded", database)).toThrow(
      "The requested fictional Tenant was not found in the database.",
    );
  });
});
