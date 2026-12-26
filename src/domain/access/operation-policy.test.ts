import { describe, expect, it } from "vitest";
import {
  evaluateOperationPolicy,
  type OperationPolicy,
  type VerifiedOperationEvidence,
} from "./operation-policy";

const policy: OperationPolicy = {
  operation: "PER-009",
  profile: "responsavel_estoque",
  organizationalScope: "E2",
  dataScope: "S2",
};

// Synthetic test policy only; not an institutional grant.
const evidence: VerifiedOperationEvidence = {
  operation: "PER-009",
  actorIdentityId: "actor",
  tenantId: "tenant-a",
  resourceTenantId: "tenant-a",
  profiles: ["responsavel_estoque"],
  permissionGranted: true,
  organizationalScope: "E2",
  dataScope: "S2",
  organizationalScopeVerified: true,
  dataScopeVerified: true,
  stateVerified: true,
  authorityVerified: true,
  segregationVerified: true,
  auditReady: true,
  incompatibleIdentityIds: ["other"],
};

describe("operation policy evaluation", () => {
  it("accepts complete synthetic evidence", () => {
    expect(evaluateOperationPolicy(policy, evidence)).toBe(true);
  });

  it("denies missing policy", () => {
    expect(evaluateOperationPolicy(undefined, evidence)).toBe(false);
  });

  it("rejects matching evidence outside the M1 administrative matrix", () => {
    for (const operation of ["PER-030", "PER-031"]) {
      const admin = {
        ...policy,
        operation,
        profile: "administrador_tenant" as const,
        organizationalScope: "E3",
      };
      const check = (candidate: OperationPolicy) =>
        evaluateOperationPolicy(candidate, {
          ...evidence,
          ...candidate,
          profiles: [candidate.profile],
        });
      expect(check(admin)).toBe(true);
      expect(check({ ...admin, organizationalScope: "E4" })).toBe(false);
      expect(check({ ...admin, dataScope: "S3" })).toBe(false);
      expect(check({ ...admin, profile: "administracao_grupo" })).toBe(false);
    }
  });

  const failures: Partial<VerifiedOperationEvidence>[] = [
    { operation: "PER-030" },
    { resourceTenantId: "tenant-b" },
    { profiles: ["administrador_tenant"] },
    { permissionGranted: false },
    { organizationalScope: "E3" },
    { dataScope: "S3" },
    { organizationalScopeVerified: false },
    { dataScopeVerified: false },
    { stateVerified: false },
    { authorityVerified: false },
    { segregationVerified: false },
    { auditReady: false },
    { incompatibleIdentityIds: ["ACTOR"] },
    { actorIdentityId: "" },
  ];

  it.each(failures)("denies incomplete or incompatible evidence: %j", (failure) => {
    expect(evaluateOperationPolicy(policy, { ...evidence, ...failure })).toBe(false);
  });
});
