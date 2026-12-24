import { randomUUID as uuid } from "node:crypto";
import { assessPostgresDiagnosticInTransaction as assess } from "./break-glass-diagnostic.server";
import { checkPostgresConnection } from "./postgres.server";
import { Client } from "pg";
import type { BreakGlassCustodyProvider, CustodyOrder } from "@/domain/access/break-glass-custody";
import { simulateCustody, reconcileCustody } from "./break-glass-custody.server";
import { expect, it } from "vitest";
import type { DesignationAct } from "@/domain/access/break-glass-designation";
import { postgresBreakGlassDesignations } from "./break-glass-designations.server";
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

async function fixture(
  c: Client,
  short = false,
  beforeApproval?: (
    intent: BreakGlassIntent,
    ref: string,
    person: string,
    role: "owner" | "independent-approver",
  ) => Promise<void>,
  diagnostic = false,
) {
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
    context: diagnostic ? "platform" : "tenant",
    tenantId: diagnostic ? null : "test-a",
    operation: diagnostic ? "checkPostgresConnection" : "test",
    resource: diagnostic ? "HYPERDRIVE" : "a",
    scope: "E3",
  });
  const pair = { intent, firstEvidenceId: uuid(), secondEvidenceId: uuid() };
  await c.query("INSERT INTO gestoque_stock.break_glass_requests VALUES ($1,$2,$3,$4,$5,$6)", [
    intent.requestId,
    intent.incidentId,
    intent.requester.realIdentityId,
    uuid(),
    intent.context,
    intent.tenantId,
  ]);
  await c.query(
    `INSERT INTO gestoque_stock.break_glass_intents VALUES
    ($1,1,$2,$3,'fixture',true,true,'diagnosis',$4,$5,'E3',NULL)`,
    [
      intent.requestId,
      intent.evidenceId,
      intent.executor.realIdentityId,
      intent.operation,
      intent.resource,
    ],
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
    await beforeApproval?.(intent, ref, person, role);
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

async function withClients(run: (c: Client, other: Client) => Promise<void>) {
  if (process.env["TEST_DATABASE_URL"] !== url) throw new Error("Disposable PostgreSQL required");
  const c = new Client({ connectionString: url });
  const other = new Client({ connectionString: url });
  await c.connect();
  try {
    await other.connect();
    await c.query(`CREATE TEMP TABLE bg_proof (
      "designationId" uuid PRIMARY KEY,"actorId" uuid,role text,"intentEvidenceId" uuid,
      "approvalId" uuid,"validFrom" float8,"validUntil" float8,"revokedAt" float8)`);
    await run(c, other);
  } finally {
    await Promise.all([c.end(), other.end()]);
  }
}

const denied = { dualApprovalVerified: false, accessGranted: false };

// Originals are controlled independently of the PostgreSQL index. No real
// institutional instrument or credential is issued by these fixtures.
async function indexAct(c: Client, act: DesignationAct) {
  await c.query(
    `INSERT INTO gestoque_stock.break_glass_designation_acts
    (id,instrument_id,kind,actor_id,issuer_id,association_id,mandate_id,intent_evidence_id,
     capacity,power,issued_at,valid_from,valid_until)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      act.id,
      act.instrumentId,
      act.kind,
      act.actorId,
      act.issuerId,
      act.associationId,
      act.mandateId,
      act.intentEvidenceId,
      act.capacity,
      act.power,
      new Date(act.issuedAt),
      new Date(act.validFrom),
      act.validUntil === null ? null : new Date(act.validUntil),
    ],
  );
}

async function indexedPair(c: Client, diagnostic = false) {
  const originals = new Map<string, DesignationAct>();
  const store = async (act: DesignationAct) => {
    originals.set(act.instrumentId, Object.freeze(act));
    await indexAct(c, act);
  };
  const start = Date.now() - 60000;
  const binding: DesignationAct = {
    id: uuid(),
    instrumentId: uuid(),
    kind: "association",
    actorId: "",
    issuerId: uuid(),
    associationId: null,
    mandateId: null,
    intentEvidenceId: null,
    capacity: null,
    power: null,
    issuedAt: start,
    validFrom: start,
    validUntil: null,
  };
  let owner: DesignationAct;
  let mandate: DesignationAct;
  const pair = await fixture(
    c,
    false,
    async (intent, id, actorId, role) => {
      if (role === "owner") {
        owner = { ...binding, actorId };
        await store(owner);
      } else {
        mandate = {
          ...binding,
          id: uuid(),
          instrumentId: uuid(),
          actorId: uuid(),
          kind: "mandate",
          associationId: owner.id,
          issuerId: owner.actorId,
          intentEvidenceId: intent.evidenceId,
          power: "designate",
          capacity: role,
          validUntil: start + 180000,
        };
        await store(mandate);
      }
      await store({
        ...binding,
        id,
        instrumentId: uuid(),
        kind: "designation",
        actorId,
        issuerId: role === "owner" ? owner.actorId : mandate.actorId,
        associationId: owner.id,
        mandateId: role === "owner" ? null : mandate.id,
        intentEvidenceId: intent.evidenceId,
        capacity: role,
      });
    },
    diagnostic,
  );
  const adapter = postgresBreakGlassDesignations({
    async lockVerifiedAct(_client, id) {
      return originals.get(id) ?? null;
    },
  });
  return { pair, originals, adapter, owner: owner!, mandate: mandate! };
}

const revokeAct = `INSERT INTO gestoque_stock.break_glass_designation_acts
  (id,instrument_id,kind,actor_id,issuer_id,association_id,mandate_id,target_id,issued_at,valid_from)
  VALUES (gen_random_uuid(), gen_random_uuid(),'revocation',$1,$2,$3,$4,$5,
          statement_timestamp()-interval '1 second',statement_timestamp()-interval '1 second')`;

const env = { HYPERDRIVE: { connectionString: url } };
async function custodyFixture(c: Client, durationMs = 60000, diagnostic = false) {
  const { pair, owner, originals } = await indexedPair(c, diagnostic);
  const custodian = actor();
  const act: DesignationAct = {
    ...owner,
    id: uuid(),
    instrumentId: uuid(),
    kind: "designation",
    issuerId: owner.actorId,
    associationId: owner.id,
    actorId: custodian.realIdentityId,
    capacity: "custodian",
    intentEvidenceId: pair.intent.evidenceId,
    validUntil: Date.now() + durationMs,
  };
  await c.query(
    "INSERT INTO gestoque_stock.break_glass_designation_refs VALUES ($1,$2,'custodian')",
    [act.id, act.actorId],
  );
  await indexAct(c, act);
  originals.set(act.instrumentId, act);
  const input = { ...pair, custodian, designationId: act.id };
  const source = {
    async lockVerifiedAct(_c: Client, id: string) {
      return originals.get(id) ?? null;
    },
  };
  const calls: string[] = [];
  const provider: BreakGlassCustodyProvider = {
    mode: "simulation",
    async prepareCustody({ id, deadline }) {
      calls.push("prepare");
      return { id, deadline, status: "PREPARED" };
    },
    async releaseCustody({ id, deadline }) {
      calls.push("release");
      return { id, deadline, status: "SIMULATED_RELEASE" };
    },
    async closeCustody() {
      calls.push("close");
    },
    async revokeCustody() {
      calls.push("revoke");
    },
    async readCustodyStatus(id) {
      return { id, deadline: 0, status: "CLOSED" };
    },
    async verifyClosure() {
      return true;
    },
  };
  const history = async () =>
    (
      await c.query(
        `SELECT * FROM gestoque_stock.break_glass_custody_audit
    WHERE request_id=$1 ORDER BY seq`,
        [input.intent.requestId],
      )
    ).rows;
  return { input, provider, calls, history, source, act, owner, originals };
}

it("custody binds the independent custodian and single simulation to the audited approvals", async () => {
  await withClients(async (c) => {
    const { input, provider, calls, history, source, act, originals } = await custodyFixture(c);
    originals.delete(act.instrumentId);
    await simulateCustody(env, input, source, provider);
    originals.set(act.instrumentId, act);
    await simulateCustody(env, { ...input, custodian: actor() }, source, provider);
    await simulateCustody(
      env,
      { ...input, intent: Object.freeze({ ...input.intent, resource: "other" }) },
      source,
      provider,
    );
    await simulateCustody(env, { ...input, secondEvidenceId: uuid() }, source, provider);
    expect(calls).toEqual([]);
    expect(await history()).toEqual([]);
    const run = () => simulateCustody(env, input, source, provider);
    expect(await Promise.all([run(), run()])).toEqual([
      { accessGranted: false },
      { accessGranted: false },
    ]);
    await run();
    expect(calls).toEqual(["prepare", "release", "close"]);
    const rows = await history();
    expect(rows.map((r) => r.stage)).toEqual([
      "PENDING",
      "PREPARED",
      "SIMULATED_RELEASE",
      "CLOSING",
      "CLOSED",
    ]);
    expect(rows[0]).toMatchObject({
      custodian_id: act.actorId,
      executor_id: input.intent.executor.realIdentityId,
      tenant_id: "test-a",
      operation_code: "test",
      resource_id: "a",
      intent_evidence_id: input.intent.evidenceId,
    });
    expect(rows[0].deadline.getTime()).toBe(act.validUntil);
    expect(rows.every((r) => r.access_granted === false)).toBe(true);
    expect(await lifetime(c, input.intent)).toMatchObject({
      state: "APPROVED",
      access_granted: false,
    });
    await expect(
      c.query("DELETE FROM gestoque_stock.break_glass_custody_steps WHERE custody_id=$1", [
        rows[0].id,
      ]),
    ).rejects.toMatchObject({ code: "23514" });
  });
});

it("custody cannot extend a designation expiring during preparation", async () => {
  await withClients(async (c) => {
    const { input, provider, calls, history, source } = await custodyFixture(c, 1200);
    const prepare = provider.prepareCustody;
    provider.prepareCustody = async (order) => {
      await c.query("SELECT pg_sleep_until(to_timestamp($1::float8/1000))", [order.deadline]);
      return prepare(order);
    };
    await simulateCustody(env, input, source, provider);
    expect(calls).toEqual(["prepare", "revoke"]);
    expect((await history()).map((r) => r.stage)).toEqual(["PENDING", "REVOKING", "CLOSED"]);
  });
});

it("custody compensates after concurrent revocation without calling release", async () => {
  await withClients(async (c, other) => {
    const { input, provider, calls, history, source, act, owner } = await custodyFixture(c);
    const prepare = provider.prepareCustody;
    provider.prepareCustody = async (order) => {
      await other.query(revokeAct, [act.actorId, owner.actorId, owner.id, null, act.id]);
      return prepare(order);
    };
    await simulateCustody(env, input, source, provider);
    expect(calls).toEqual(["prepare", "revoke"]);
    expect((await history()).map((r) => r.stage)).toEqual(["PENDING", "REVOKING", "CLOSED"]);
  });
});

it("custody reconciles uncertain release without exposing provider data or retrying release", async () => {
  await withClients(async (c) => {
    const { input, provider, calls, history, source } = await custodyFixture(c);
    provider.releaseCustody = async () => {
      calls.push("release");
      throw new Error("sensitive-fixture");
    };
    provider.verifyClosure = async () => false;
    await simulateCustody(env, input, source, provider);
    const rows = await history();
    expect(rows.at(-1).stage).toBe("RECONCILIATION_REQUIRED");
    expect(JSON.stringify(rows)).not.toContain("sensitive-fixture");
    provider.verifyClosure = async () => true;
    await reconcileCustody(env, rows[0].id, provider);
    await reconcileCustody(env, rows[0].id, provider);
    expect((await history()).at(-1).stage).toBe("CLOSED");
    expect(calls).toEqual(["prepare", "release", "revoke", "revoke"]);
  });
});

it("custody compensates even when local confirmation cannot reach PostgreSQL", async () => {
  await withClients(async (c) => {
    const { input, provider, calls, history, source } = await custodyFixture(c);
    const disconnected: { HYPERDRIVE?: typeof env.HYPERDRIVE } = { ...env };
    const releaseOrder = provider.releaseCustody;
    provider.releaseCustody = async (order) => {
      delete disconnected.HYPERDRIVE;
      return releaseOrder(order);
    };
    expect(await simulateCustody(disconnected, input, source, provider)).toEqual({
      accessGranted: false,
    });
    expect(calls).toEqual(["prepare", "release", "revoke"]);
    const rows = await history();
    expect(rows.at(-1).stage).toBe("PREPARED");
    await reconcileCustody(env, rows[0].id, provider);
    expect((await history()).at(-1).stage).toBe("CLOSED");
  });
});

it("custody refuses provider substitution of deadline or order", async () => {
  await withClients(async (c) => {
    const { input, provider, calls, history, source } = await custodyFixture(c);
    provider.releaseCustody = async (order: CustodyOrder) => ({
      id: uuid(),
      deadline: order.deadline + 1,
      status: "SIMULATED_RELEASE",
    });
    await simulateCustody(env, input, source, provider);
    expect(calls).toEqual(["prepare", "revoke"]);
    expect((await history()).map((r) => r.stage)).toEqual([
      "PENDING",
      "PREPARED",
      "REVOKING",
      "CLOSED",
    ]);
  });
});

it("requires independently verified owner, mandate and exact designations", async () => {
  await withClients(async (c) => {
    await c.query("BEGIN");
    const { pair, adapter, originals, owner, mandate } = await indexedPair(c);
    expect(await evaluate(c, pair, postgresBreakGlassDesignations())).toEqual(denied);
    expect(await evaluate(c, pair, adapter)).toEqual({
      dualApprovalVerified: true,
      accessGranted: false,
    });
    for (const [id, act] of originals) {
      originals.set(id, { ...act, issuerId: uuid() });
      expect(await evaluate(c, pair, adapter)).toEqual(denied);
      originals.set(id, act);
    }
    originals.delete(owner.instrumentId);
    expect(await evaluate(c, pair, adapter)).toEqual(denied);
    originals.set(owner.instrumentId, owner);
    const second = [...originals.values()].find((act) => act.mandateId === mandate.id)!;
    await c.query("SAVEPOINT incompatible");
    await expect(
      c.query(revokeAct, [second.actorId, mandate.actorId, owner.id, mandate.id, second.id]),
    ).rejects.toMatchObject({ code: "23514" });
    await c.query("ROLLBACK TO incompatible");
    await indexAct(c, {
      ...mandate,
      id: uuid(),
      instrumentId: uuid(),
      power: "revoke",
      actorId: mandate.actorId,
    });
    const {
      rows: [revoker],
    } = await c.query(
      "SELECT id FROM gestoque_stock.break_glass_designation_acts WHERE association_id=$1 AND power='revoke'",
      [owner.id],
    );
    await c.query(revokeAct, [second.actorId, mandate.actorId, owner.id, revoker.id, second.id]);
    expect(await evaluate(c, pair, adapter)).toEqual(denied);
    await c.query("ROLLBACK");
    expect(
      (
        await c.query("SELECT FROM gestoque_stock.break_glass_designation_acts WHERE id=$1", [
          owner.id,
        ])
      ).rowCount,
    ).toBe(0);
  });
});

it("rechecks a committed mandate revocation after a conflicting proof lock", async () => {
  await withClients(async (c, other) => {
    const { pair, adapter, owner, mandate } = await indexedPair(c);
    const {
      rows: [{ pid }],
    } = await c.query("SELECT pg_backend_pid() AS pid");
    await other.query("BEGIN");
    await other.query(revokeAct, [mandate.actorId, owner.actorId, owner.id, null, mandate.id]);
    await c.query("BEGIN");
    const evaluating = evaluate(c, pair, adapter);
    const blocked = await waitForBlock(other, pid);
    await other.query("COMMIT");
    expect(await evaluating).toEqual(denied);
    expect(blocked).toBe(true);
    await c.query("ROLLBACK");
    await expect(
      other.query(
        "UPDATE gestoque_stock.break_glass_designation_acts SET actor_id=gen_random_uuid() WHERE id=$1",
        [owner.id],
      ),
    ).rejects.toMatchObject({ code: "23514" });
    await other.query("SET ROLE gestoque_app");
    await expect(
      other.query("SELECT FROM gestoque_stock.break_glass_designation_acts"),
    ).rejects.toMatchObject({ code: "42501" });
  });
});
it("requires both independent live proofs for exactly the persisted Break-Glass intent", async () => {
  await withClients(async (c, other) => {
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
    expect(await lifetime(c, pair.intent)).toMatchObject({
      state: "REVOKED",
      access_granted: false,
    });

    const expiring = await fixture(c, true);
    const delay: BreakGlassDesignationSource = {
      async lockProof(client, approval) {
        if (approval.action === "second") await client.query("SELECT pg_sleep(0.55)");
        return source.lockProof(client, approval);
      },
    };
    expect(await evaluate(c, expiring, delay)).toEqual(denied);
    expect(await lifetime(c, expiring.intent)).toMatchObject({
      state: "EXPIRED",
      atDeadline: true,
    });
    await c.query("ROLLBACK");
    expect(
      (
        await c.query(
          "SELECT action FROM gestoque_stock.break_glass_events WHERE request_id=$1 ORDER BY seq",
          [pair.intent.requestId],
        )
      ).rows.map((r) => r.action),
    ).toEqual(["request", "first", "second", "revoke"]);
  });
});

async function lifetime(client: Client, intent: BreakGlassIntent) {
  const result = await client.query(
    `SELECT state,access_granted,closed_at=deadline AS "atDeadline"
    FROM gestoque_stock.read_break_glass_lifetime($1,$2,$3)`,
    [intent.requestId, intent.version, intent.evidenceId],
  );
  return result.rows[0];
}

const release = `INSERT INTO gestoque_stock.break_glass_events
  (request_id,version,evidence_id,action,actor_id,designation_id,capacity,valid_until)
  SELECT $1,1,gen_random_uuid(),'release',actor_id,id,capacity,clock_timestamp()+$3::interval
  FROM gestoque_stock.break_glass_designation_refs WHERE id=$2`;

it("keeps ordinary connectivity independent and rejects simulated custody with atomic audit", async () => {
  await withClients(async (c) => {
    expect(await checkPostgresConnection(env)).toBe(true);
    const { input, source, provider } = await custodyFixture(c, 60000, true);
    const i = input.intent;
    const attempt = { ...input, executorDesignationId: uuid(), releaseId: uuid() };
    const proof = {
      ...source,
      async lockIncident() {
        return {
          incidentId: i.incidentId,
          intentEvidenceId: i.evidenceId,
          critical: true,
          ordinaryMeansInsufficient: true,
          validUntil: Date.now() + 60000,
        };
      },
    };
    const reasons = async () =>
      (
        await c.query(
          "SELECT reason FROM gestoque_stock.break_glass_diagnostic_denials WHERE actor_id=$1 AND NOT access_granted ORDER BY occurred_at,id",
          [i.executor.realIdentityId],
        )
      ).rows.map((r) => r.reason);
    await c.query("BEGIN");
    for (const intent of [
      { ...i, resource: "other" },
      { ...i, operation: "other" },
      { ...i, tenantId: "test-a" },
    ]) {
      expect(
        await assess(c, i.executor, { ...attempt, intent: Object.freeze(intent) }, proof),
      ).toEqual({ accessGranted: false });
    }
    await assess(c, i.executor, attempt, {
      ...source,
      async lockIncident() {
        return null;
      },
    });
    await assess(c, i.executor, attempt, {
      ...source,
      async lockIncident() {
        return { ...(await proof.lockIncident()), ordinaryMeansInsufficient: false };
      },
    });
    await assess(c, i.executor, attempt, proof);
    expect(await reasons()).toEqual([
      "MISMATCH",
      "MISMATCH",
      "MISMATCH",
      "NEED_UNVERIFIED",
      "ORDINARY_SUFFICIENT",
      "NO_RELEASE",
    ]);
    await c.query("ROLLBACK");
    expect(await reasons()).toEqual([]);
    await simulateCustody(env, input, source, provider);
    await c.query("BEGIN");
    expect(await assess(c, i.executor, attempt, proof)).toEqual({ accessGranted: false });
    await c.query("COMMIT");
    expect(await reasons()).toEqual(["SIMULATED_CUSTODY"]);
    await expect(
      c.query("DELETE FROM gestoque_stock.break_glass_diagnostic_denials WHERE actor_id=$1", [
        i.executor.realIdentityId,
      ]),
    ).rejects.toMatchObject({ code: "23514" });
  });
});

it("rechecks the exact released pair and revocation during execution without dispatch", async () => {
  await withClients(async (c, other) => {
    const { input, source, act, originals } = await custodyFixture(c, 60000, true);
    const i = input.intent;
    const executor: DesignationAct = {
      ...act,
      id: uuid(),
      instrumentId: uuid(),
      actorId: i.executor.realIdentityId,
      capacity: "executor",
    };
    await c.query(
      "INSERT INTO gestoque_stock.break_glass_designation_refs VALUES ($1,$2,'executor')",
      [executor.id, executor.actorId],
    );
    await indexAct(c, executor);
    originals.set(executor.instrumentId, executor);
    const {
      rows: [event],
    } = await c.query(release + " RETURNING evidence_id", [i.requestId, act.id, "1 minute"]);
    const attempt = { ...input, executorDesignationId: executor.id, releaseId: event.evidence_id };
    const proof = {
      ...source,
      async lockIncident() {
        return {
          incidentId: i.incidentId,
          intentEvidenceId: i.evidenceId,
          critical: true,
          ordinaryMeansInsufficient: true,
          validUntil: Date.now() + 60000,
        };
      },
    };
    await c.query("BEGIN");
    expect(await evaluate(c, input, postgresBreakGlassDesignations(source))).toEqual(denied);
    await assess(c, i.executor, attempt, {
      ...proof,
      async lockIncident() {
        return { ...(await proof.lockIncident()), validUntil: Date.now() - 1 };
      },
    });
    await assess(c, i.executor, { ...attempt, firstEvidenceId: uuid() }, proof);
    await assess(c, i.executor, { ...attempt, executorDesignationId: act.id }, proof);
    await assess(c, i.executor, attempt, {
      ...proof,
      async lockVerifiedAct(client, id) {
        return id === act.instrumentId ? null : source.lockVerifiedAct(client, id);
      },
    });
    expect(await assess(c, i.executor, attempt, proof)).toEqual({ accessGranted: false });
    let revoked = false;
    await assess(c, i.executor, attempt, {
      ...proof,
      async lockVerifiedAct(client, id) {
        if (!revoked && originals.get(id)?.capacity === "owner") {
          await other.query(
            `INSERT INTO gestoque_stock.break_glass_events (request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
 SELECT request_id,version,gen_random_uuid(),'revoke',actor_id,designation_id,capacity,'fixture'
 FROM gestoque_stock.break_glass_events WHERE evidence_id=$1`,
            [input.firstEvidenceId],
          );
          revoked = true;
        }
        return source.lockVerifiedAct(client, id);
      },
    });
    const audit = await c.query(
      "SELECT reason FROM gestoque_stock.break_glass_diagnostic_denials WHERE actor_id=$1 AND request_audit_id IS NOT NULL AND NOT access_granted ORDER BY occurred_at",
      [executor.actorId],
    );
    expect(audit.rows.map((r) => r.reason)).toEqual([
      "INVALID_AUTHORITY",
      "INVALID_AUTHORITY",
      "INVALID_AUTHORITY",
      "INVALID_AUTHORITY",
      "NO_OPERATIONAL_CUSTODY",
      "INVALID_AUTHORITY",
    ]);
    expect(revoked).toBe(true);
    await c.query("ROLLBACK");
  });
});

it("expires at the shorter release deadline and requires a fresh approval pair for renewal", async () => {
  await withClients(async (c, other) => {
    const pair = await fixture(c);
    const { intent } = pair;
    const ref = uuid();
    await c.query(
      "INSERT INTO gestoque_stock.break_glass_designation_refs VALUES ($1,gen_random_uuid(),'custodian')",
      [ref],
    );
    await expect(c.query(release, [intent.requestId, ref, "31 minutes"])).rejects.toMatchObject({
      code: "23514",
    });
    await c.query(release, [intent.requestId, ref, "800 milliseconds"]);
    expect(await lifetime(other, intent)).toMatchObject({ state: "ACTIVE", access_granted: false });
    await expect(c.query(release, [intent.requestId, ref, "10 minutes"])).rejects.toMatchObject({
      code: "23514",
    });
    await other.query("BEGIN");
    await other.query("SELECT pg_sleep(0.85)");
    expect(await lifetime(other, intent)).toMatchObject({
      state: "EXPIRED",
      atDeadline: true,
      access_granted: false,
    });
    const pending = await other.query(
      `SELECT status, closed_at=valid_until AS exact FROM gestoque_stock.break_glass_reviews
       JOIN gestoque_stock.break_glass_events USING(request_id,version)
       WHERE request_id=$1 AND action='release'`,
      [intent.requestId],
    );
    expect(pending.rows).toEqual([{ status: "PENDING", exact: true }]);
    await other.query(
      `INSERT INTO gestoque_stock.break_glass_events
      (request_id,version,evidence_id,action) VALUES ($1,1,gen_random_uuid(),'expire')`,
      [intent.requestId],
    );
    await other.query("COMMIT");
    expect(await lifetime(c, intent)).toMatchObject({ state: "EXPIRED", atDeadline: true });
    const expiry = await c.query(
      `SELECT actor_identity_id, occurred_at=closed_at AS exact
       FROM gestoque_stock.break_glass_audit_history
       JOIN gestoque_stock.break_glass_reviews USING(request_id,version)
       WHERE request_id=$1 AND action='expire'`,
      [intent.requestId],
    );
    expect(expiry.rows).toEqual([{ actor_identity_id: null, exact: true }]);
    await expect(c.query(release, [intent.requestId, ref, "10 minutes"])).rejects.toMatchObject({
      code: "23514",
    });
    const fresh = await fixture(c);
    await c.query("BEGIN");
    expect(await evaluate(c, { ...fresh, firstEvidenceId: pair.firstEvidenceId }, source)).toEqual(
      denied,
    );
    expect(
      await evaluate(c, { ...fresh, secondEvidenceId: pair.secondEvidenceId }, source),
    ).toEqual(denied);
    expect(await evaluate(c, fresh, source)).toEqual({
      dualApprovalVerified: true,
      accessGranted: false,
    });
    await c.query("ROLLBACK");
  });
});

async function waitForBlock(blocker: Client, pid: number) {
  for (let i = 0; i < 100; i++) {
    const result = await blocker.query(
      "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1)) AS waiting",
      [pid],
    );
    if (result.rows[0].waiting) return true;
    await blocker.query("SELECT pg_sleep(0.005)");
  }
  return false;
}

it("serializes competing revocation and expiry without a second terminal event", async () => {
  await withClients(async (c, other) => {
    const {
      rows: [{ pid }],
    } = await c.query("SELECT pg_backend_pid() AS pid");
    const pair = await fixture(c, true);
    await other.query("BEGIN");
    await other.query(
      `INSERT INTO gestoque_stock.break_glass_events
      (request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
      SELECT request_id,version,gen_random_uuid(),'revoke',actor_id,designation_id,capacity,'fixture'
      FROM gestoque_stock.break_glass_events WHERE evidence_id=$1`,
      [pair.firstEvidenceId],
    );
    await c.query("BEGIN");
    await c.query("SELECT pg_sleep(0.55)");
    expect(await evaluate(c, pair, source)).toEqual(denied);
    const pending = c
      .query(
        `INSERT INTO gestoque_stock.break_glass_events
      (request_id,version,evidence_id,action) VALUES ($1,1,gen_random_uuid(),'expire')`,
        [pair.intent.requestId],
      )
      .then(
        () => "inserted",
        (e) => e.code,
      );
    const blocked = await waitForBlock(other, pid);
    await other.query("COMMIT");
    expect(await pending).toBe("23505");
    expect(blocked).toBe(true);
    await c.query("ROLLBACK");
    expect(await lifetime(c, pair.intent)).toMatchObject({
      state: "REVOKED",
      access_granted: false,
    });
  });
});

it("rolls back a release expiring during a foreign key lock wait", async () => {
  await withClients(async (c, other) => {
    const { intent } = await fixture(c);
    const ref = uuid();
    await c.query(
      "INSERT INTO gestoque_stock.break_glass_designation_refs VALUES ($1,gen_random_uuid(),'custodian')",
      [ref],
    );
    await other.query("BEGIN");
    await other.query(
      "SELECT id FROM gestoque_stock.break_glass_designation_refs WHERE id=$1 FOR UPDATE",
      [ref],
    );
    const {
      rows: [{ pid }],
    } = await c.query("SELECT pg_backend_pid() AS pid");
    await c.query("BEGIN");
    const marker = uuid();
    await c.query(
      "INSERT INTO gestoque_stock.break_glass_designation_refs VALUES ($1,gen_random_uuid(),'custodian')",
      [marker],
    );
    const pending = c.query(release, [intent.requestId, ref, "800 milliseconds"]).then(
      () => "inserted",
      (e) => e.code,
    );
    const blocked = await waitForBlock(other, pid);
    await other.query("SELECT pg_sleep(0.85)");
    await other.query("COMMIT");
    const outcome = await pending;
    await c.query("COMMIT");
    expect(blocked).toBe(true);
    expect(outcome).toBe("23514");
    expect(
      (
        await other.query("SELECT FROM gestoque_stock.break_glass_designation_refs WHERE id=$1", [
          marker,
        ])
      ).rowCount,
    ).toBe(0);
    expect(
      (
        await other.query(
          "SELECT FROM gestoque_stock.break_glass_events WHERE request_id=$1 AND action='release'",
          [intent.requestId],
        )
      ).rowCount,
    ).toBe(0);
  });
});
