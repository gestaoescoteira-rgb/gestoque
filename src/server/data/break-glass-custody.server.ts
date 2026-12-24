import type { Client } from "pg";
import { BREAK_GLASS, type BreakGlassActor } from "@/domain/access/break-glass";
import {
  matchesCustody,
  type BreakGlassCustodyProvider,
  type CustodyOrder,
} from "@/domain/access/break-glass-custody";
import { withPostgres, type PostgresEnvironment } from "./postgres.server";
import {
  evaluateBreakGlassApprovalsInTransaction,
  type ApprovalPair,
} from "./break-glass-approvals.server";
import {
  lockCustodianProof,
  postgresBreakGlassDesignations,
  type InstitutionalActSource,
} from "./break-glass-designations.server";

interface CustodyInput extends ApprovalPair {
  readonly custodian: BreakGlassActor;
  readonly designationId: string;
}

const denied = Object.freeze({ accessGranted: false as const });
type Stage =
  "PREPARED" | "SIMULATED_RELEASE" | "CLOSING" | "REVOKING" | "RECONCILIATION_REQUIRED" | "CLOSED";

// Each database phase owns its connection. Never hold locks over provider I/O.
function transaction<T>(env: PostgresEnvironment, work: (client: Client) => Promise<T>) {
  return withPostgres(env, async (client) => {
    await client.query("BEGIN ISOLATION LEVEL READ COMMITTED");
    try {
      const value = await work(client);
      await client.query("COMMIT");
      return value;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}

async function eligibility(c: Client, input: CustodyInput, source: InstitutionalActSource) {
  const { intent, designationId, custodian } = input;
  const proof = await lockCustodianProof(
    c,
    source,
    designationId,
    custodian.realIdentityId,
    intent.evidenceId,
  );
  if (!proof) return null;
  let end = proof.validUntil ?? Infinity;
  const approvals = postgresBreakGlassDesignations(source);
  const decision = await evaluateBreakGlassApprovalsInTransaction(c, input, {
    async lockProof(client, approval) {
      const p = await approvals.lockProof(client, approval);
      end = Math.min(end, p?.validUntil ?? Infinity);
      return p;
    },
  });
  if (!decision.dualApprovalVerified) return null;
  const {
    rows: [bound],
  } = await c.query<{ deadline: number }>(
    `
    SELECT floor(extract(epoch FROM least(checked_at+interval '30 minutes',deadline,
      to_timestamp($4::float8/1000)))*1000)::float8 AS deadline
    FROM gestoque_stock.read_break_glass_lifetime($1,$2,$3)
    WHERE state='APPROVED' AND ($4::float8 IS NULL OR checked_at<to_timestamp($4::float8/1000))`,
    [intent.requestId, intent.version, intent.evidenceId, Number.isFinite(end) ? end : null],
  );
  return bound?.deadline ?? null;
}

async function append(c: Client, id: string, stage: Stage) {
  await c.query(
    "INSERT INTO gestoque_stock.break_glass_custody_steps(custody_id,stage) VALUES($1,$2)",
    [id, stage],
  );
}

async function reserve(c: Client, input: CustodyInput, source: InstitutionalActSource) {
  const deadline = await eligibility(c, input, source);
  if (deadline === null) return null;
  const { intent, custodian, designationId, firstEvidenceId, secondEvidenceId } = input;
  const {
    rows: [row],
  } = await c.query<{ id: string }>(
    `
    INSERT INTO gestoque_stock.break_glass_custody
      (request_id,version,custodian_id,designation_id,first_audit_id,second_audit_id,deadline)
    SELECT $1,$2,$3,$4,f.audit_id,s.audit_id,to_timestamp($7::float8/1000)
      FROM gestoque_stock.break_glass_audit_history f
      JOIN gestoque_stock.break_glass_audit_history s USING(request_id,version)
      WHERE f.evidence_id=$5 AND s.evidence_id=$6
    ON CONFLICT(request_id,version) DO NOTHING RETURNING id`,
    [
      intent.requestId,
      intent.version,
      custodian.realIdentityId,
      designationId,
      firstEvidenceId,
      secondEvidenceId,
      deadline,
    ],
  );
  if (!row) return null;
  return Object.freeze<CustodyOrder>({
    id: row.id,
    deadline,
    firstEvidenceId,
    secondEvidenceId,
    intentEvidenceId: intent.evidenceId,
    custodianId: custodian.realIdentityId,
    executorId: intent.executor.realIdentityId,
    context: intent.context,
    tenantId: intent.tenantId,
    operation: intent.operation,
    resource: intent.resource,
    scope: intent.scope,
  });
}

async function progress(env: PostgresEnvironment, id: string, stage: Stage) {
  return transaction(env, async (c) => {
    const {
      rows: [attempt],
    } = await c.query("SELECT id FROM gestoque_stock.break_glass_custody WHERE id=$1 FOR UPDATE", [
      id,
    ]);
    if (!attempt) return false;
    const {
      rows: [last],
    } = await c.query(
      "SELECT stage FROM gestoque_stock.break_glass_custody_steps WHERE custody_id=$1 ORDER BY seq DESC LIMIT 1",
      [id],
    );
    if (last.stage === "CLOSED") return false;
    if (last.stage !== stage && !(stage === "REVOKING" && last.stage === "RECONCILIATION_REQUIRED"))
      await append(c, id, stage);
    return true;
  });
}

async function confirmed(provider: BreakGlassCustodyProvider, id: string) {
  const receipt = await provider.readCustodyStatus(id);
  return (
    receipt.id === id && receipt.status === "CLOSED" && (await provider.verifyClosure(id)) === true
  );
}

/** Recovery only. A retry can never prepare, extend or release an order. */
export async function reconcileCustody(
  env: PostgresEnvironment,
  id: string,
  provider: BreakGlassCustodyProvider,
) {
  if (provider.mode !== "simulation") return denied;
  if (!(await progress(env, id, "REVOKING"))) return denied;
  try {
    await provider.revokeCustody(id);
    if (await confirmed(provider, id)) {
      await progress(env, id, "CLOSED");
      return denied;
    }
  } catch {
    // Never persist or propagate provider errors, which may contain credentials.
  }
  await progress(env, id, "RECONCILIATION_REQUIRED");
  return denied;
}

/** Structural exercise only. Always close the simulation, never issue access. */
export async function simulateCustody(
  env: PostgresEnvironment,
  request: CustodyInput,
  source: InstitutionalActSource,
  provider: BreakGlassCustodyProvider,
) {
  const input = Object.freeze({ ...request });
  if (
    provider.mode !== "simulation" ||
    !source ||
    input.custodian.kind !== BREAK_GLASS ||
    "userId" in input.custodian ||
    !Object.isFrozen(input.custodian)
  )
    return denied;
  const order = await transaction(env, (c) => reserve(c, input, source));
  if (!order) return denied;
  try {
    for (const stage of ["PREPARED", "SIMULATED_RELEASE"] as const) {
      const receipt =
        stage === "PREPARED"
          ? await provider.prepareCustody(order)
          : await provider.releaseCustody(order);
      if (!matchesCustody(order, receipt, stage)) throw new Error("Unconfirmed custody");
      await transaction(env, async (c) => {
        const deadline = await eligibility(c, input, source);
        if (deadline === null || deadline < order.deadline)
          throw new Error("Invalid custody window");
        await append(c, order.id, stage);
      });
    }
    await progress(env, order.id, "CLOSING");
    await provider.closeCustody(order.id);
    if (!(await confirmed(provider, order.id))) throw new Error("Closure unconfirmed");
    await progress(env, order.id, "CLOSED");
  } catch {
    try {
      return await reconcileCustody(env, order.id, provider);
    } catch {
      // The order was committed before the first call. A database outage
      // must not prevent compensation. Its unfinished journal is the retry
      // anchor; never infer confirmed closure from this best-effort call.
      try {
        await provider.revokeCustody(order.id);
      } catch {
        // No raw provider error may escape this boundary.
      }
      return denied;
    }
  }
  return denied;
}
