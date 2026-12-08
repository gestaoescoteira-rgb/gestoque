import { describe, expect, it } from "vitest";
import { evaluateAuthority, type AuthorityRule, type VerifiedApproval } from "./operation-authority";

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
    [first],
    [first, { ...second, identityId: "FIRST" }],
    [first, { ...second, tenantId: "other" }],
    [first, { ...second, operationId: "other" }],
    [first, { ...second, authorized: false }],
  ])("rejects invalid approval sets", (...approvals) => {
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
