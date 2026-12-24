import { describe, expect, it } from "vitest";
import {
  BREAK_GLASS,
  projectBreakGlass,
  type BreakGlassActor,
  type BreakGlassFact,
  type BreakGlassIntent,
} from "./break-glass";
import { ORDINARY_USER, requireOrdinaryUser } from "./root-identity";

const actor = (realIdentityId: string): BreakGlassActor =>
  Object.freeze({ kind: BREAK_GLASS, realIdentityId });
const intent: BreakGlassIntent = Object.freeze({
  requestId: "request",
  version: 1,
  incidentId: "incident",
  critical: true,
  ordinaryMeansInsufficient: true,
  justification: "ordinary recovery failed",
  evidenceId: "report",
  requester: actor("requester"),
  executor: actor("executor"),
  purpose: "recovery",
  context: "tenant",
  tenantId: "tenant-a",
  operation: "recover",
  resource: "resource-a",
  scope: "E3",
});
const evidence = (id: string, at: number) => ({
  intent,
  actor: actor(id),
  designationId: "designation-" + id,
  evidenceId: "fact-" + at,
  at,
  validUntil: null,
});
const first = { ...evidence("a", 1), action: "first", role: "delegate" } as const;
const second = { ...evidence("b", 2), action: "second", role: "independent-approver" } as const;
const release = {
  ...evidence("c", 3),
  action: "release",
  role: "custodian",
  endsAt: 3 + 30 * 60_000,
} as const;
const active = [first, second, release];
const project = (facts: readonly BreakGlassFact[], now = 10) =>
  projectBreakGlass(intent, facts, now);

describe("Break-Glass structural projection", () => {
  it("tracks two independent decisions and custody without granting access", () => {
    expect([0, 1, 2, 3].map((n) => project(active.slice(0, n)).state)).toEqual([
      "REQUESTED",
      "PARTIALLY_APPROVED",
      "APPROVED",
      "ACTIVE",
    ]);
    expect(project(active).accessGranted).toBe(false);
    expect(project([{ ...first, action: "deny" }]).state).toBe("DENIED");
  });

  it("rejects ordinary, Root and serialized actors and cannot enter ordinary membership", () => {
    for (const candidate of [
      { kind: ORDINARY_USER, userId: "a" },
      { kind: "root", realIdentityId: "a" },
      JSON.parse(JSON.stringify(first.actor)),
      { ...first.actor, userId: "a" },
    ]) {
      expect(() => project([{ ...first, actor: candidate }])).toThrow();
    }
    // @ts-expect-error Exceptional actors cannot enter the ordinary identity boundary.
    expect(() => requireOrdinaryUser(first.actor)).toThrow();
  });

  it("rejects missing prerequisites and unapproved E4", () => {
    for (const change of [
      { critical: false },
      { ordinaryMeansInsufficient: false },
      { scope: "E4" },
      { tenantId: null },
      { operation: " " },
      { resource: "" },
      { evidenceId: "" },
    ]) {
      expect(() =>
        projectBreakGlass(Object.freeze({ ...intent, ...change }) as BreakGlassIntent, [], 1),
      ).toThrow();
    }
  });

  it("binds both approvals to one immutable intent and segregates real actors", () => {
    const invalid: BreakGlassFact[][] = [
      [{ ...first, actor: intent.requester }],
      [first, { ...second, actor: actor("A") }],
      [first, { ...second, actor: intent.executor }],
      [first, { ...second, designationId: "" }],
      [first, { ...second, evidenceId: first.evidenceId }],
      [first, { ...first, ...evidence("other", 2) }],
      [first, { ...second, intent: Object.freeze({ ...intent, tenantId: "tenant-b" }) }],
      [first, { ...second, intent: Object.freeze({ ...intent, version: 2 }) }],
      [first, release],
      [first, second, { ...release, endsAt: release.endsAt + 1 }],
      [first, { ...second, validUntil: 3 }, release],
      [...active, release],
    ];
    for (const history of invalid) expect(() => project(history)).toThrow();
  });

  it("expires at the earliest deadline without a scheduled transition", () => {
    expect(project(active, release.endsAt - 1).state).toBe("ACTIVE");
    expect(project(active, release.endsAt).state).toBe("EXPIRED");
    expect(project([{ ...first, validUntil: 7 }, second, release])).toMatchObject({
      state: "EXPIRED",
      closedAt: 7,
    });
  });

  it("preserves terminal states and records independent review even when late", () => {
    const revoke = { ...evidence("security", 4), action: "revoke", role: "security" } as const;
    const complete = { ...evidence("executor", 4), action: "complete", role: "executor" } as const;
    expect(project([...active, complete]).state).toBe("COMPLETED");
    const closed = [...active, revoke];
    const due = 4 + 24 * 60 * 60_000;
    const review = { ...evidence("reviewer", due), action: "review", role: "reviewer" } as const;
    expect(() => project([...closed, { ...release, ...evidence("c", 5) }])).toThrow();
    for (const id of ["a", "b", "executor"]) {
      expect(() => project([...closed, { ...review, actor: actor(id) }], due)).toThrow();
    }
    expect(project([...closed, review], due)).toMatchObject({
      state: "REVOKED",
      reviewDueAt: due,
      reviewOverdue: false,
    });
    expect(project([...closed, { ...review, at: due + 1 }], due + 1).reviewOverdue).toBe(true);
  });
});
