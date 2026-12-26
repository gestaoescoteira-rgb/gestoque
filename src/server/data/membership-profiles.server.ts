import { isOrdinaryProfile, type OrdinaryProfile } from "@/domain/access/ordinary-profiles";
import {
  matchesAuthenticatedMembership,
  type AuthenticatedTenantContext,
} from "../services/authenticated-tenant-context-service";
import { withPostgres, type PostgresEnvironment } from "./postgres.server";

/** Internal server-only read; context must originate from authenticated resolver. */
export async function listMembershipProfiles(
  env: PostgresEnvironment,
  context: AuthenticatedTenantContext,
): Promise<readonly OrdinaryProfile[]> {
  if (!matchesAuthenticatedMembership(context)) return Object.freeze([]);
  return withPostgres(env, async (client) => {
    await client.query("BEGIN READ ONLY");
    try {
      await client.query(
        "SELECT set_config('gestoque.identity_id', $1, true), set_config('gestoque.tenant_id', $2, true)",
        [context.identity.userId.toLowerCase(), context.tenantId],
      );
      const result = await client.query<{ profile_code: unknown }>(
        `SELECT p.profile_code
          FROM gestoque_stock.membership_profiles p
          JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
          WHERE m.id = $1::uuid AND m.identity_id = $2::uuid AND m.tenant_id = $3
            AND (m.valid_until IS NULL OR m.valid_until >= clock_timestamp())
            AND p.revoked_at IS NULL AND p.created_at <= now()
          ORDER BY p.profile_code`,
        [context.membership.id, context.identity.userId, context.tenantId],
      );
      const profiles = result.rows.map(({ profile_code }) => {
        if (!isOrdinaryProfile(profile_code)) throw new Error("Invalid stored profile");
        return profile_code;
      });
      await client.query("COMMIT");
      return Object.freeze(profiles);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}
