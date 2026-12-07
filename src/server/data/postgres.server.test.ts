import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkPostgresConnection, withPostgres } from "./postgres.server";

const mocks = vi.hoisted(() => ({
  connect: vi.fn(),
  end: vi.fn(),
  query: vi.fn(),
}));

vi.mock("pg", () => ({
  Client: class {
    connect = mocks.connect;
    end = mocks.end;
    query = mocks.query;
  },
}));

const env = { HYPERDRIVE: { connectionString: "postgres://example.invalid/test" } };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.connect.mockResolvedValue(undefined);
  mocks.end.mockResolvedValue(undefined);
});

describe("PostgreSQL connection", () => {
  it("rejects missing binding", async () => {
    await expect(checkPostgresConnection({})).rejects.toThrow("PostgreSQL binding unavailable");
    expect(mocks.connect).not.toHaveBeenCalled();
  });

  it("checks readiness and closes the connection", async () => {
    mocks.query.mockResolvedValue({ rows: [{ ready: 1 }] });
    await expect(checkPostgresConnection(env)).resolves.toBe(true);
    expect(mocks.query).toHaveBeenCalledWith("SELECT 1 AS ready");
    expect(mocks.end).toHaveBeenCalledOnce();
  });

  it("closes the connection after operation failure", async () => {
    await expect(
      withPostgres(env, async () => {
        throw new Error("operation failed");
      }),
    ).rejects.toThrow("operation failed");
    expect(mocks.end).toHaveBeenCalledOnce();
  });

  it("closes the client after connection failure", async () => {
    mocks.connect.mockRejectedValue(new Error("connection failed"));
    await expect(checkPostgresConnection(env)).rejects.toThrow("connection failed");
    expect(mocks.end).toHaveBeenCalledOnce();
  });
});
