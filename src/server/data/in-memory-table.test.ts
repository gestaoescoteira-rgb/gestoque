import { describe, expect, it } from "vitest";

import { InMemoryTable } from "./in-memory-table";

interface TestRecord {
  readonly id: string;
  label: string;
}

describe("InMemoryTable", () => {
  it("lists and finds cloned records", () => {
    const table = new InMemoryTable<TestRecord>([{ id: "record-1", label: "Original" }]);

    const listed = table.list();
    const listedRecord = listed[0];

    if (!listedRecord) {
      throw new Error("Expected the seeded record to be listed.");
    }

    listedRecord.label = "Changed outside the table";

    expect(table.findById("record-1")).toEqual({
      id: "record-1",
      label: "Original",
    });
  });

  it("inserts records and rejects duplicate identifiers", () => {
    const table = new InMemoryTable<TestRecord>();

    expect(table.insert({ id: "record-1", label: "New" })).toEqual({
      id: "record-1",
      label: "New",
    });
    expect(() => table.insert({ id: "record-1", label: "Duplicate" })).toThrow(
      'Record "record-1" already exists.',
    );
  });

  it("updates a record without allowing its identifier to change", () => {
    const table = new InMemoryTable<TestRecord>([{ id: "record-1", label: "Before" }]);

    expect(
      table.update("record-1", (record) => ({
        ...record,
        label: "After",
      })),
    ).toEqual({ id: "record-1", label: "After" });

    expect(() =>
      table.update("record-1", (record) => ({
        ...record,
        id: "record-2",
      })),
    ).toThrow("A record ID cannot be changed.");
  });

  it("rejects updates for missing records and deletes existing records", () => {
    const table = new InMemoryTable<TestRecord>([{ id: "record-1", label: "Existing" }]);

    expect(() => table.update("missing", (record) => record)).toThrow(
      'Record "missing" was not found.',
    );
    expect(table.delete("record-1")).toBe(true);
    expect(table.delete("record-1")).toBe(false);
    expect(table.list()).toEqual([]);
  });
});
