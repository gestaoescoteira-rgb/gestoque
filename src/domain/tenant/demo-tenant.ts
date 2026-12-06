import { createTenantContext, createTenantId, type Tenant } from "./tenant";

export const demoTenant: Tenant = Object.freeze({
  id: createTenantId("tenant-demo-001"),
  name: "Grupo Escoteiro de Demonstração A",
});

export const secondDemoTenant: Tenant = Object.freeze({
  id: createTenantId("tenant-demo-002"),
  name: "Grupo Escoteiro de Demonstração B",
});

/** Fictional-only options for the development Tenant switcher. */
export const demoTenants: readonly Tenant[] = Object.freeze([demoTenant, secondDemoTenant]);

export const defaultDemoTenantContext = createTenantContext(demoTenant.id);
