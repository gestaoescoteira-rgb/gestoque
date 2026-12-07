import { beforeEach, describe, expect, it, vi } from "vitest";
import { withPostgresTransaction } from "./postgres-transaction.server";

const mocks = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock("./postgres.server", () => ({
  withPostgres: (_env: unknown, operation: (client: unknown) => unknown) =>
    operation({ query: mocks.query }),
}));

beforeEach(() => {
  mocks.query.mockReset();
  mocks.query.mockImplementation(async (sql: string) => ({ command: sql }));
});

describe("PostgreSQL transaction boundary", () => {
  it("commits successful operations", async () => {
    await expect(withPostgresTransaction({}, async () => 42)).resolves.toBe(42);
    expect(mocks.query.mock.calls).toEqual([["BEGIN"], ["COMMIT"]]);
  });

  it("rolls back failed operations", async () => {
    await expect(
      withPostgresTransaction({}, async () => {
        throw new Error("operation failed");
      }),
    ).rejects.toThrow("operation failed");
    expect(mocks.query.mock.calls).toEqual([["BEGIN"], ["ROLLBACK"]]);
  });

  it("does not execute an operation if BEGIN fails", async () => {
    mocks.query.mockRejectedValueOnce(new Error("begin failed"));
    const operation = vi.fn();
    await expect(withPostgresTransaction({}, operation)).rejects.toThrow("begin failed");
    expect(operation).not.toHaveBeenCalled();
  });

  it("rejects a COMMIT that reports rollback", async () => {
    mocks.query.mockResolvedValueOnce({ command: "BEGIN" });
    mocks.query.mockResolvedValueOnce({ command: "ROLLBACK" });
    await expect(withPostgresTransaction({}, async () => 42)).rejects.toThrow(
      "PostgreSQL transaction was not committed",
    );
  });

  it("preserves both operation and rollback failures", async () => {
    mocks.query.mockResolvedValueOnce({ command: "BEGIN" });
    mocks.query.mockRejectedValueOnce(new Error("rollback failed"));
    await expect(
      withPostgresTransaction({}, async () => {
        throw new Error("operation failed");
      }),
    ).rejects.toBeInstanceOf(AggregateError);
  });
});
