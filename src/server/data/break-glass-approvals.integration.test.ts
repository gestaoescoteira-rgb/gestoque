import { randomUUID as uuid } from "node:crypto";
import { Client } from "pg";
import { expect, it } from "vitest";
import {
  BREAK_GLASS,
  type BreakGlassActor,
  type BreakGlassIntent,
} from "@/domain/access/break-glass";
import {
  evaluateBreakGlassApprovalsInTransaction as evaluate,
  type BreakGlassDesignationSource,
} from "./break-glass-approvals.server";

const url = "postgresql://ci_user:ci_only_password@127.0.0.1:5432/gestoque_ci";
const actor = (): BreakGlassActor => Object.freeze({ kind: BREAK_GLASS, realIdentityId: uuid() });

// Disposable institutional source double. The production tables alone cannot prove authority.
const source: BreakGlassDesignationSource = {
  async lockProof(client, approval) {
    const result = await client.query(
      `SELECT * FROM pg_temp.bg_proof WHERE "designationId"=$1 FOR SHARE`,
      [approval.designationId],
    );
    return result.rows[0] ?? null;
  },
};

async function fixture(c: Client, short = false) {
  const intent: BreakGlassIntent = Object.freeze({
    requestId: uuid(),
    version: 1,
    incidentId: uuid(),
    critical: true,
    ordinaryMeansInsufficient: true,
    justification: "fixture",
    evidenceId: uuid(),
    requester: actor(),
    executor: actor(),
    purpose: "diagnosis",
    context: "tenant",
    tenantId: "test-a",
    operation: "test",
    resource: "a",
    scope: "E3",
  });
  const pair = { intent, firstEvidenceId: uuid(), secondEvidenceId: uuid() };
  await c.query(
    "INSERT INTO gestoque_stock.break_glass_requests VALUES ($1,$2,$3,$4,'tenant','test-a')",
    [intent.requestId, intent.incidentId, intent.requester.realIdentityId, uuid()],
  );
  await c.query(
    `INSERT INTO gestoque_stock.break_glass_intents VALUES
    ($1,1,$2,$3,'fixture',true,true,'diagnosis','test','a','E3',NULL)`,
    [intent.requestId, intent.evidenceId, intent.executor.realIdentityId],
  );
  for (const [slot, role, id] of [
    ["first", "owner", pair.firstEvidenceId],
    ["second", "independent-approver", pair.secondEvidenceId],
  ] as const) {
    const person = uuid(),
      ref = uuid();
    await c.query("INSERT INTO gestoque_stock.break_glass_designation_refs VALUES ($1,$2,$3)", [
      ref,
      person,
      role,
    ]);
    await c.query(
      `INSERT INTO gestoque_stock.break_glass_events
      (request_id,version,evidence_id,action,actor_id,designation_id,capacity,valid_until)
      VALUES ($1,1,$2,$3,$4,$5,$6,CASE WHEN $7 THEN clock_timestamp()+interval '500 milliseconds' END)`,
      [intent.requestId, id, slot, person, ref, role, short && slot === "second"],
    );
    await c.query("INSERT INTO pg_temp.bg_proof VALUES ($1,$2,$3,$4,$5,0,NULL,NULL)", [
      ref,
      person,
      role,
      intent.evidenceId,
      id,
    ]);
  }
  return pair;
}

const denied = { dualApprovalVerified: false, accessGranted: false };
it("requires both independent live proofs for exactly the persisted Break-Glass intent", async () => {
  if (process.env["TEST_DATABASE_URL"] !== url) throw new Error("Disposable PostgreSQL required");
  const c = new Client({ connectionString: url });
  const other = new Client({ connectionString: url });
  await c.connect();
  try {
    await other.connect();
    await c.query(`CREATE TEMP TABLE bg_proof (
      "designationId" uuid PRIMARY KEY,"actorId" uuid,role text,"intentEvidenceId" uuid,
      "approvalId" uuid,"validFrom" float8,"validUntil" float8,"revokedAt" float8)`);
    const pair = await fixture(c);
    expect(await evaluate(c, pair, source)).toEqual(denied); // autocommit
    await c.query("BEGIN");
    expect(await evaluate(c, { ...pair, intent: { ...pair.intent } }, source)).toEqual(denied);
    expect(await evaluate(c, pair)).toEqual(denied);
    expect(await evaluate(c, pair, source)).toEqual({
      dualApprovalVerified: true,
      accessGranted: false,
    });
    for (const change of [
      { tenantId: "test-b" },
      { executor: actor() },
      { requester: actor() },
      { resource: "b" },
      { context: "platform", tenantId: null },
      { scope: "E4", specificE4ApprovalId: uuid() },
      { operation: "other" },
      { version: 2 },
    ]) {
      const intent = Object.freeze({ ...pair.intent, ...change }) as BreakGlassIntent;
      expect(await evaluate(c, { ...pair, intent }, source)).toEqual(denied);
    }
    expect(await evaluate(c, { ...pair, firstEvidenceId: pair.secondEvidenceId }, source)).toEqual(
      denied,
    );
    for (const mutation of [
      "DELETE FROM bg_proof WHERE role='owner'",
      "DELETE FROM bg_proof WHERE role='independent-approver'",
      'UPDATE bg_proof SET "actorId"=gen_random_uuid()',
      "UPDATE bg_proof SET role='delegate' WHERE role='independent-approver'",
      'UPDATE bg_proof SET "intentEvidenceId"=gen_random_uuid()',
      'UPDATE bg_proof SET "approvalId"=gen_random_uuid()',
      'UPDATE bg_proof SET "revokedAt"=1',
      'UPDATE bg_proof SET "validFrom"=1e14',
      'UPDATE bg_proof SET "validUntil"=1',
    ]) {
      await c.query("SAVEPOINT before_change");
      await c.query(mutation);
      expect(await evaluate(c, pair, source), mutation).toEqual(denied);
      await c.query("ROLLBACK TO before_change");
    }

    // Commit a new event between the approval read and the final snapshot.
    let revoked = false;
    const concurrent: BreakGlassDesignationSource = {
      async lockProof(client, approval) {
        if (!revoked) {
          await other.query(
            `INSERT INTO gestoque_stock.break_glass_events
            (request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
            SELECT request_id,version,gen_random_uuid(),'revoke',actor_id,designation_id,capacity,'fixture'
            FROM gestoque_stock.break_glass_events WHERE evidence_id=$1`,
            [pair.firstEvidenceId],
          );
          revoked = true;
        }
        return source.lockProof(client, approval);
      },
    };
    expect(await evaluate(c, pair, concurrent)).toEqual(denied);
    expect(revoked).toBe(true);
    expect(await evaluate(c, pair, source)).toEqual(denied);

    const expiring = await fixture(c, true);
    const delay: BreakGlassDesignationSource = {
      async lockProof(client, approval) {
        if (approval.action === "second") await client.query("SELECT pg_sleep(0.55)");
        return source.lockProof(client, approval);
      },
    };
    expect(await evaluate(c, expiring, delay)).toEqual(denied);
    await c.query("ROLLBACK");
    expect(
      (
        await c.query(
          "SELECT action FROM gestoque_stock.break_glass_events WHERE request_id=$1 ORDER BY seq",
          [pair.intent.requestId],
        )
      ).rows.map((r) => r.action),
    ).toEqual(["request", "first", "second", "revoke"]);
  } finally {
    await Promise.all([c.end(), other.end()]);
  }
});
