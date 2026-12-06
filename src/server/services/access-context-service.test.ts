import { describe, expect, it } from "vitest";

import { createTenantId } from "@/domain/tenant/tenant";
import { demoIdentity, demoMemberships } from "@/domain/access/demo-access";

import { createDevelopmentDatabase } from "../data/development-database";
import type { TenantMembership } from "@/domain/access/access";
import { resolveDemoTenantContext } from "./access-context-service";

describe("simulated identity, membership, and Tenant context", () => {
  const fixedNow = new Date("2026-12-04T18:00:00.000Z");

  it("resolves the same fictional identity through either of its explicit Tenant memberships", () => {
    const database = createDevelopmentDatabase();

    const first = resolveDemoTenantContext("tenant-demo-001", database, fixedNow);
    const second = resolveDemoTenantContext("tenant-demo-002", database, fixedNow);

    expect(first.identityId).toBe(demoIdentity.id);
    expect(second.identityId).toBe(demoIdentity.id);
    expect(first.membershipId).toBe("membership-demo-001");
    expect(second.membershipId).toBe("membership-demo-002");
    expect(first.tenantId).toEqual(createTenantId("tenant-demo-001"));
    expect(second.tenantId).toEqual(createTenantId("tenant-demo-002"));
    expect(first.kind).toBe("simulated");
  });

  it("rejects a known Tenant when the fictional identity has no membership for it", () => {
    const database = createDevelopmentDatabase(undefined, undefined, []);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "No valid simulated membership exists for this identity and Tenant.",
    );
  });

  it("does not substitute another Tenant when the requested identifier is unknown", () => {
    const database = createDevelopmentDatabase();

    expect(() => resolveDemoTenantContext("tenant-not-seeded", database, fixedNow)).toThrow(
      "The requested fictional Tenant was not found in the database.",
    );
  });

  it("does not accept a membership that belongs to a different identity", () => {
    const otherIdentityMembership: TenantMembership = {
      ...demoMemberships[0]!,
      userId: "user-demo-other",
    };
    const database = createDevelopmentDatabase(undefined, undefined, [otherIdentityMembership]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "No valid simulated membership exists for this identity and Tenant.",
    );
  });

  it("rejects an inactive membership", () => {
    const inactiveMembership: TenantMembership = {
      ...demoMemberships[0]!,
      status: "inactive",
    };
    const database = createDevelopmentDatabase(undefined, undefined, [inactiveMembership]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "No valid simulated membership exists for this identity and Tenant.",
    );
  });

  it("rejects a membership that has not started yet", () => {
    const futureMembership: TenantMembership = {
      ...demoMemberships[0]!,
      validFrom: "2026-12-05T00:00:00.000Z",
    };
    const database = createDevelopmentDatabase(undefined, undefined, [futureMembership]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "No valid simulated membership exists for this identity and Tenant.",
    );
  });

  it("rejects an expired membership", () => {
    const expiredMembership: TenantMembership = {
      ...demoMemberships[0]!,
      validUntil: "2026-12-03T23:59:59.000Z",
    };
    const database = createDevelopmentDatabase(undefined, undefined, [expiredMembership]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "No valid simulated membership exists for this identity and Tenant.",
    );
  });

  it("rejects malformed validity dates instead of treating them as open-ended", () => {
    const malformedMembership: TenantMembership = {
      ...demoMemberships[0]!,
      validFrom: "not-a-date",
    };
    const database = createDevelopmentDatabase(undefined, undefined, [malformedMembership]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "No valid simulated membership exists for this identity and Tenant.",
    );
  });

  it("fails closed when multiple active memberships make the relationship ambiguous", () => {
    const duplicateMembership: TenantMembership = {
      ...demoMemberships[0]!,
      id: "membership-demo-duplicate",
    };
    const database = createDevelopmentDatabase(undefined, undefined, [
      demoMemberships[0]!,
      duplicateMembership,
    ]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "The simulated identity and Tenant membership is ambiguous.",
    );
  });

  it("rejects an inactive identity", () => {
    const inactiveIdentity = { ...demoIdentity, status: "inactive" as const };
    const database = createDevelopmentDatabase(undefined, [inactiveIdentity]);

    expect(() => resolveDemoTenantContext("tenant-demo-001", database, fixedNow)).toThrow(
      "The simulated identity is not active.",
    );
  });

  it("rejects an empty requested Tenant identifier", () => {
    expect(() => resolveDemoTenantContext("   ", undefined, fixedNow)).toThrow(
      "Tenant ID is required.",
    );
  });
});
