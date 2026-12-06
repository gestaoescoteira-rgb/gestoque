import { describe, expect, it } from "vitest";

import { createTenantContext, createTenantId } from "@/domain/tenant/tenant";

import { InMemoryTable } from "./in-memory-table";
import { TenantScopedInMemoryTable } from "./tenant-scoped-in-memory-table";

interface TestRecord {
  readonly id: string;
  readonly tenantId: ReturnType<typeof createTenantId>;
  readonly label: string;
}

const tenantA = createTenantId("tenant-a");
const tenantB = createTenantId("tenant-b");
const contextA = createTenantContext(tenantA);
const contextB = createTenantContext(tenantB);

function createTable(): TenantScopedInMemoryTable<TestRecord> {
  return new TenantScopedInMemoryTable(
    new InMemoryTable<TestRecord>([
      { id: "record-a", tenantId: tenantA, label: "Tenant A record" },
      { id: "record-b", tenantId: tenantB, label: "Tenant B record" },
    ]),
  );
}

describe("TenantScopedInMemoryTable", () => {
  it("lists only records belonging to the supplied Tenant", () => {
    expect(createTable().list(contextA)).toEqual([
      { id: "record-a", tenantId: tenantA, label: "Tenant A record" },
    ]);
  });

  it("does not return a foreign record through direct ID lookup", () => {
    expect(createTable().findById("record-b", contextA)).toBeUndefined();
  });

  it("assigns the Tenant from the supplied context on insert", () => {
    const table = createTable();

    const inserted = table.insert(
      { id: "record-new", tenantId: tenantB, label: "New record" },
      contextA,
    );

    expect(inserted.tenantId).toBe(tenantA);
    expect(table.findById("record-new", contextA)?.label).toBe("New record");
    expect(table.findById("record-new", contextB)).toBeUndefined();
  });

  it("updates a record only when it belongs to the supplied Tenant", () => {
    const table = createTable();

    expect(
      table.update("record-a", contextA, (record) => ({
        ...record,
        label: "Updated by Tenant A",
      }))?.label,
    ).toBe("Updated by Tenant A");

    expect(
      table.update("record-b", contextA, (record) => ({
        ...record,
        label: "Unauthorized update",
      })),
    ).toBeUndefined();
    expect(table.findById("record-b", contextB)?.label).toBe("Tenant B record");
  });

  it("does not allow an update to move a record to another Tenant", () => {
    const table = createTable();

    expect(() =>
      table.update("record-a", contextA, (record) => ({
        ...record,
        tenantId: tenantB,
      })),
    ).toThrow("A record Tenant cannot be changed.");
    expect(table.findById("record-a", contextA)?.tenantId).toBe(tenantA);
  });

  it("deletes only records visible in the supplied Tenant scope", () => {
    const table = createTable();

    expect(table.delete("record-b", contextA)).toBe(false);
    expect(table.findById("record-b", contextB)).toBeDefined();
    expect(table.delete("record-a", contextA)).toBe(true);
    expect(table.findById("record-a", contextA)).toBeUndefined();
  });

  it("fails closed when context is absent for every operation", () => {
    const table = createTable();

    expect(() => table.list(undefined)).toThrow("Tenant context is required for this operation.");
    expect(() => table.findById("record-a", undefined)).toThrow(
      "Tenant context is required for this operation.",
    );
    expect(() =>
      table.insert(
        { id: "record-c", tenantId: tenantA, label: "No context" },
        undefined,
      ),
    ).toThrow("Tenant context is required for this operation.");
    expect(() =>
      table.update("record-a", undefined, (record) => record),
    ).toThrow("Tenant context is required for this operation.");
    expect(() => table.delete("record-a", undefined)).toThrow(
      "Tenant context is required for this operation.",
    );
  });
});
