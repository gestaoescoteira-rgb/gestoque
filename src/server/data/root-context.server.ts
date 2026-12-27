import type { RootIdentity } from "@/domain/access/root-identity";
import { withPostgresTransaction } from "./postgres-transaction.server";
import { authenticateSubject, type SupabaseAuthEnvironment } from "./supabase-auth.server";

type RootEnvironment = SupabaseAuthEnvironment & {
  ROOT_HYPERDRIVE?: { connectionString: string };
};
type Target = { kind: "root-global"; tenantId?: never } | { kind: "root-tenant"; tenantId: string };

/** Internal, disabled without a segregated connection. A committed receipt
 * identifies this check only. It cannot authorize another operation. */
export async function checkRootContext(
  env: RootEnvironment,
  authorization: string | null,
  target: Target,
) {
  if (!env.ROOT_HYPERDRIVE?.connectionString) throw new Error("Root unavailable");
  let tenant: string | null;
  if (target.kind === "root-global" && !("tenantId" in target)) tenant = null;
  else if (
    target.kind === "root-tenant" &&
    typeof target.tenantId === "string" &&
    target.tenantId.trim() &&
    !/\p{Surrogate}/u.test(target.tenantId) &&
    !target.tenantId.includes("\0")
  )
    tenant = target.tenantId;
  else throw new Error("Invalid Root target");
  const { subject, sessionId } = await authenticateSubject(env, authorization);
  const receipt = await withPostgresTransaction({ HYPERDRIVE: env.ROOT_HYPERDRIVE }, async (c) => {
    const result = await c.query<{ receipt: string | null }>(
      "SELECT gestoque_stock.admit_root_context($1,$2,$3) AS receipt",
      [subject, sessionId, tenant],
    );
    return result.rows[0]?.receipt;
  });
  // A normal refusal must commit its audit event before returning.
  if (!receipt) throw new Error("Root denied");
  const identity: RootIdentity = Object.freeze({ kind: "root", realIdentityId: subject });
  return tenant === null
    ? Object.freeze({ kind: "root-global" as const, identity, receipt })
    : Object.freeze({ kind: "root-tenant" as const, identity, tenantId: tenant, receipt });
}
