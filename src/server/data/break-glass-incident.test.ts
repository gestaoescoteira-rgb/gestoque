import { webcrypto } from "node:crypto";
import { it, expect, vi, afterEach } from "vitest";
import type { Client } from "pg";
import { BREAK_GLASS, type BreakGlassIntent } from "@/domain/access/break-glass";
import { diagnosticSources } from "./break-glass-incident.server";
afterEach(() => {
  vi.unstubAllGlobals();
});
it("binds independent observation, signed declaration and current authority to one intent", async () => {
  vi.stubGlobal("crypto", webcrypto);
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, [
    "sign",
    "verify",
  ]);
  const target = {
    incidentId: "incident",
    operation: "checkPostgresConnection",
    resource: "HYPERDRIVE",
    scope: "E3",
    context: "platform",
    tenantId: null,
    requestId: "request",
    version: 1,
    critical: true,
    ordinaryMeansInsufficient: true,
    justification: "fixture",
  } as const;
  const intent: BreakGlassIntent = {
    purpose: "diagnosis",
    ...target,
    evidenceId: "intent",
    requester: { kind: BREAK_GLASS, realIdentityId: "a" },
    executor: { kind: BREAK_GLASS, realIdentityId: "b" },
  };
  const record = {
    ...target,
    instrumentId: "document",
    issuerId: "owner",
    intentEvidenceId: "intent",
    observationId: "observation",
    issuedAt: 10,
    validUntil: 40,
  };
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      keys.privateKey,
      new TextEncoder().encode(JSON.stringify(["gestoque.break-glass.v1", "incident", record])),
    ),
  );
  let now = 15,
    authorized = true,
    active = true,
    observationId = "observation";
  const c = { query: async () => ({ rows: [{ now }] }) } as unknown as Client;
  const source = diagnosticSources(
    {
      async lockVerifiedAct() {
        return null;
      },
    },
    {
      async lockSigner() {
        return keys.publicKey;
      },
      async lockDeclaration() {
        return { record, signature };
      },
      async lockDeclarationAuthority() {
        return authorized
          ? { actorId: "owner", role: "owner", validFrom: 1, validUntil: 30 }
          : null;
      },
    },
    {
      async lockActiveObservation() {
        return { ...target, observationId, active, observedAt: 8, validUntil: 20 };
      },
    },
  );
  const read = () => source.lockIncident(c, intent);
  expect(await read()).toMatchObject({ validUntil: 20, ordinaryMeansInsufficient: true });
  expect(await source.lockIncident(c, { ...intent, version: 2 })).toBeNull();
  authorized = false;
  expect(await read()).toBeNull();
  authorized = true;
  active = false;
  expect(await read()).toBeNull();
  active = true;
  observationId = "other";
  expect(await read()).toBeNull();
  observationId = "observation";
  now = 20;
  expect(await read()).toBeNull();
});
