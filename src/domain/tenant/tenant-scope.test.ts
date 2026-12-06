import { describe, expect, it } from "vitest";

import { createTenantContext, createTenantId } from "./tenant";
import {
  attachTenantContext,
  findForTenant,
  listForTenant,
  type IdentifiableTenantScopedRecord,
} from "./tenant-scope";

interface DemoRecord extends IdentifiableTenantScopedRecord {
  readonly label: string;
}

const tenantA = createTenantId("tenant-a");
const tenantB = createTenantId("tenant-b");

const records: DemoRecord[] = [
  { id: "record-1", tenantId: tenantA, label: "Registro do Tenant A" },
  { id: "record-2", tenantId: tenantB, label: "Registro do Tenant B" },
];

describe("tenant-scoped simulated data access", () => {
  it("returns only records belonging to the active Tenant", () => {
    expect(listForTenant(records, createTenantContext(tenantA))).toEqual([records[0]]);
  });

  it("returns an empty list when the Tenant has no records", () => {
    const tenantWithoutRecords = createTenantId("tenant-empty");

    expect(listForTenant(records, createTenantContext(tenantWithoutRecords))).toEqual([]);
  });

  it("finds a record by ID only inside the active Tenant", () => {
    expect(findForTenant(records, "record-1", createTenantContext(tenantA))).toEqual(records[0]);

    expect(findForTenant(records, "record-2", createTenantContext(tenantA))).toBeUndefined();
  });

  it("does not expose a foreign Tenant record through direct ID lookup", () => {
    expect(findForTenant(records, "record-2", createTenantContext(tenantA))).toBeUndefined();
  });

  it("assigns the Tenant from the trusted context when creating a record", () => {
    const record = attachTenantContext(
      { id: "record-3", label: "Novo registro" },
      createTenantContext(tenantA),
    );

    expect(record).toEqual({
      id: "record-3",
      label: "Novo registro",
      tenantId: tenantA,
    });
    expect(Object.isFrozen(record)).toBe(true);
  });

  it("does not allow a submitted Tenant ID to override the active context", () => {
    const submittedRecord = {
      id: "record-4",
      label: "Tentativa de atribuição",
      tenantId: tenantB,
    };

    const record = attachTenantContext(submittedRecord, createTenantContext(tenantA));

    expect(record.tenantId).toBe(tenantA);
  });

  it("fails closed when creating a record without Tenant context", () => {
    expect(() => attachTenantContext({ id: "record-5" }, undefined)).toThrow(
      "Tenant context is required for this operation.",
    );
  });

  it("fails closed when the Tenant context is missing", () => {
    expect(() => listForTenant(records, undefined)).toThrow(
      "Tenant context is required for this operation.",
    );
    expect(() => findForTenant(records, "record-1", undefined)).toThrow(
      "Tenant context is required for this operation.",
    );
  });
});
