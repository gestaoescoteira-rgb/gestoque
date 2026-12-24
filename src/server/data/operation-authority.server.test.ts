import { ORDINARY_USER } from "@/domain/access/root-identity";
import type { Client } from "pg";
import { describe, expect, it, vi } from "vitest";
import type { OperationPolicy } from "@/domain/access/operation-policy";
import type { AuthenticatedTenantContext } from "../services/authenticated-tenant-context-service";
import { hasPersistedAuthorityInTransaction } from "./operation-authority.server";

const context = {
  identity: { kind: ORDINARY_USER, userId: "actor" },
  membership: { id: "membership" },
  tenantId: "tenant",
} as AuthenticatedTenantContext;
const policy: OperationPolicy = {
  operation: "CI-ONLY",
  profile: "responsavel_estoque",
  organizationalScope: "E3",
  dataScope: "S3",
};
const resolvedScopes = { grantId: "grant", organizationalScope: "E3", dataScope: "S3" };
const resource = { id: "reservation", lineId: "line", quantity: 5 };

describe("Exact reservation authority transaction adapter", () => {
  it.each([
    ["rule", "approver", "approval", true],
    ["rule", "approver", "different", false],
    ["other-rule", "approver", "approval", false],
    ["rule", "other-approver", "approval", false],
  ] as const)(
    "counts only locked evidence for rule %s and approver %s with ID %s",
    async (rule, approver, id, expected) => {
      const query = vi
        .fn()
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ rows: [resolvedScopes] })
        .mockResolvedValueOnce({ rows: [{ deadline: "infinity" }] })
        .mockResolvedValueOnce({ rows: [{ id: rule }] })
        .mockResolvedValueOnce({ rows: [{ id, approver_identity_id: approver }] })
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [
            {
              rule_id: "rule",
              approval_id: "approval",
              mode: "simple",
              minimum_approvals: 1,
              requires_condition: false,
              approver_identity_id: "approver",
              attestations: [],
            },
          ],
        });
      const client = { query } as unknown as Client;
      expect(
        await hasPersistedAuthorityInTransaction(client, context, policy, "instance", resource, []),
      ).toBe(expected);
      expect(query).toHaveBeenLastCalledWith(
        expect.stringContaining("read_exact_reservation_authority"),
        [
          "CI-ONLY",
          "instance",
          "reservation",
          "line",
          "5",
          "E3",
          "S3",
          "membership",
          "responsavel_estoque",
          "infinity",
        ],
      );
    },
  );

  it("rejects invalid quantity before querying", async () => {
    const query = vi.fn();
    const client = { query } as unknown as Client;
    for (const quantity of [0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      expect(
        await hasPersistedAuthorityInTransaction(
          client,
          context,
          policy,
          "instance",
          { ...resource, quantity },
          [],
        ),
      ).toBe(false);
    }
    expect(query).not.toHaveBeenCalled();
  });

  it("rejects missing resource evidence", async () => {
    const query = vi.fn().mockResolvedValueOnce({}).mockResolvedValueOnce({ rows: [] });
    expect(
      await hasPersistedAuthorityInTransaction(
        { query } as unknown as Client,
        context,
        policy,
        "instance",
        resource,
        [],
      ),
    ).toBe(false);
  });
  it("requires verified conditional evidence for the same rule and independent verifier", async () => {
    for (const [rows, expected] of [
      [[], false],
      [[{ rule_id: "other", kind: "conditional", verifier_identity_id: "verifier" }], false],
      [[{ rule_id: "rule", kind: "conditional", verifier_identity_id: "actor" }], false],
      [[{ rule_id: "rule", kind: "exceptional", verifier_identity_id: "verifier" }], false],
      [
        [
          {
            rule_id: "rule",
            kind: "conditional",
            verifier_identity_id: "verifier",
            attestation_id: "different",
          },
        ],
        false,
      ],
      [[{ rule_id: "rule", kind: "conditional", verifier_identity_id: "verifier" }], true],
    ] as const) {
      const query = vi
        .fn()
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ rows: [resolvedScopes] })
        .mockResolvedValueOnce({ rows: [{ deadline: "infinity" }] })
        .mockResolvedValueOnce({ rows: [{ id: "rule" }] })
        .mockResolvedValueOnce({ rows: [{ id: "approval", approver_identity_id: "approver" }] })
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ rows: [{ id: "attestation" }] })
        .mockResolvedValueOnce({
          rows: [
            {
              rule_id: "rule",
              approval_id: "approval",
              mode: "conditional",
              minimum_approvals: 1,
              requires_condition: true,
              approver_identity_id: "approver",
              attestations: rows.map((row) => ({ attestation_id: "attestation", ...row })),
            },
          ],
        });
      expect(
        await hasPersistedAuthorityInTransaction(
          { query } as unknown as Client,
          context,
          policy,
          "instance",
          resource,
          [],
        ),
      ).toBe(expected);
      expect(query).toHaveBeenCalledTimes(8);
      const statement = query.mock.lastCall?.[0];
      expect(statement).toContain("read_exact_reservation_authority");
      expect(statement).toContain("read_verified_authority_attestations");
    }
  });
});
