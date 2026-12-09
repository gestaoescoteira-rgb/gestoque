import { describe, expect, it } from "vitest";
import {
  evaluateAuthority,
  evaluateCombinedAuthority,
  type AuthorityRule,
  type VerifiedApproval,
} from "./operation-authority";

const rule: AuthorityRule = { mode: "dual", minimumApprovals: 2, requiresCondition: false };
const first: VerifiedApproval = {
  identityId: "first",
  operationId: "operation",
  tenantId: "tenant",
  authorized: true,
};
const second: VerifiedApproval = { ...first, identityId: "second" };

describe("operation authority", () => {
  it("accepts two independent verified approvals", () => {
    expect(evaluateAuthority(rule, "operation", "tenant", [first, second], false, [])).toBe(true);
  });

  it.each([
    { approvals: [first] },
    { approvals: [first, { ...second, identityId: "FIRST" }] },
    { approvals: [first, { ...second, tenantId: "other" }] },
    { approvals: [first, { ...second, operationId: "other" }] },
    { approvals: [first, { ...second, authorized: false }] },
  ])("rejects invalid approval sets", ({ approvals }) => {
    expect(evaluateAuthority(rule, "operation", "tenant", approvals, false, [])).toBe(false);
  });

  it("rejects an incompatible participant", () => {
    expect(evaluateAuthority(rule, "operation", "tenant", [first, second], false, ["FIRST"])).toBe(
      false,
    );
  });

  it("rejects undefined authority", () => {
    expect(evaluateAuthority(undefined, "operation", "tenant", [first, second], true, [])).toBe(
      false,
    );
  });
});

describe("authority fail-closed boundaries", () => {
  it("requires verified conditions even for dual authority", () => {
    const conditionalDual = { ...rule, requiresCondition: true };
    expect(
      evaluateAuthority(conditionalDual, "operation", "tenant", [first, second], false, []),
    ).toBe(false);
    expect(
      evaluateAuthority(conditionalDual, "operation", "tenant", [first, second], true, []),
    ).toBe(true);
  });

  it("does not treat a verified condition as exceptional authorization", () => {
    const exceptional: AuthorityRule = { ...rule, mode: "exceptional" };
    expect(evaluateAuthority(exceptional, "operation", "tenant", [first, second], true, [])).toBe(
      false,
    );
  });

  it("rejects a dual rule configured with only one required approval", () => {
    expect(
      evaluateAuthority({ ...rule, minimumApprovals: 1 }, "operation", "tenant", [first], true, []),
    ).toBe(false);
  });
});

describe("combined authority requirements", () => {
  const conditional: AuthorityRule = {
    mode: "conditional",
    minimumApprovals: 1,
    requiresCondition: true,
  };
  const check = (rules: AuthorityRule[], approvals: VerifiedApproval[], verified: boolean) =>
    evaluateCombinedAuthority(rules, "operation", "tenant", approvals, verified, []);

  it("requires every applicable rule rather than any single rule", () => {
    expect(check([rule, conditional], [first, second], true)).toBe(true);
    expect(check([rule, conditional], [first, second], false)).toBe(false);
    expect(check([rule, conditional], [first], true)).toBe(false);
  });

  it("rejects empty requirements and unsupported exceptional combinations", () => {
    expect(check([], [first, second], true)).toBe(false);
    expect(check([rule, { ...rule, mode: "exceptional" }], [first, second], true)).toBe(false);
  });
});
