import { checkPostgresConnection, type PostgresEnvironment } from "./postgres.server";

export default {
  async scheduled(_event: unknown, env: PostgresEnvironment): Promise<void> {
    try {
      if (!(await checkPostgresConnection(env))) {
        throw new Error("Unexpected readiness result");
      }
      console.log("GESTOQUE_POSTGRES_DIAGNOSTIC_OK");
    } catch {
      console.error("GESTOQUE_POSTGRES_DIAGNOSTIC_FAILED");
      throw new Error("PostgreSQL diagnostic failed");
    }
  },
};
