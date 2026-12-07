import type { Client } from "pg";
import { withPostgres, type PostgresEnvironment } from "./postgres.server";

/** Internal transaction boundary; does not establish identity or authorization. */
export async function withPostgresTransaction<T>(
  env: PostgresEnvironment,
  operation: (client: Client) => Promise<T>,
): Promise<T> {
  return withPostgres(env, async (client) => {
    await client.query("BEGIN");
    try {
      const result = await operation(client);
      const commit = await client.query("COMMIT");
      if (commit.command !== "COMMIT") {
        throw new Error("PostgreSQL transaction was not committed");
      }
      return result;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          "PostgreSQL transaction and rollback failed",
        );
      }
      throw error;
    }
  });
}
