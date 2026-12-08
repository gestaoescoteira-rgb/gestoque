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
