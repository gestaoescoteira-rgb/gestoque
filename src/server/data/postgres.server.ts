import { Client } from "pg";

export interface PostgresEnvironment {
  HYPERDRIVE?: { connectionString: string };
  AUDIT_HYPERDRIVE?: { connectionString: string };
}

export async function withPostgres<T>(
  env: PostgresEnvironment,
  operation: (client: Client) => Promise<T>,
): Promise<T> {
  const connectionString = env.HYPERDRIVE?.connectionString;
  if (!connectionString) {
    throw new Error("PostgreSQL binding unavailable");
  }
  const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    return await operation(client);
  } finally {
    await client.end();
  }
}

// One fixed probe for ordinary use and DEL-07. No caller-supplied query or target.
export const postgresConnectivity = Object.freeze({
  operation: "checkPostgresConnection",
  resource: "HYPERDRIVE",
  context: "platform",
  purpose: "diagnosis",
  async probe(client: Client): Promise<boolean> {
    const result = await client.query<{ ready: number }>("SELECT 1 AS ready");
    return result.rows[0]?.ready === 1;
  },
} as const);

export async function checkPostgresConnection(env: PostgresEnvironment): Promise<boolean> {
  return withPostgres(env, postgresConnectivity.probe);
}
