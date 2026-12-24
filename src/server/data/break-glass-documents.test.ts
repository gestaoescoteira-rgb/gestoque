import { webcrypto } from "node:crypto";
import { afterEach, vi } from "vitest";
import type { Client } from "pg";
import { it, expect } from "vitest";
import type { DesignationAct } from "@/domain/access/break-glass-designation";
import { signedActSource } from "./break-glass-documents.server";

afterEach(() => {
  vi.unstubAllGlobals();
});
it("requires the current signed original and a separately trusted issuer on every lookup", async () => {
  vi.stubGlobal("crypto", webcrypto);
  const client = {} as Client;
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, [
    "sign",
    "verify",
  ]);
  const act: DesignationAct = {
    id: "a",
    instrumentId: "document",
    issuerId: "issuer",
    actorId: "owner",
    kind: "association",
    associationId: null,
    mandateId: null,
    intentEvidenceId: null,
    capacity: null,
    power: null,
    issuedAt: 1,
    validFrom: 1,
    validUntil: null,
  };
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      keys.privateKey,
      new TextEncoder().encode(JSON.stringify(["gestoque.break-glass.v1", "association", act])),
    ),
  );
  let record = act,
    current = true,
    trusted = true;
  const source = signedActSource(
    {
      async lockCurrent(c) {
        expect(c).toBe(client);
        return current ? { record, signature } : null;
      },
    },
    {
      async lockSigner(c, id, issuer, purpose) {
        expect([c, id, issuer, purpose]).toEqual([client, "document", "issuer", "association"]);
        return trusted ? keys.publicKey : null;
      },
    },
  );
  const read = () => source.lockVerifiedAct(client, "document");
  expect(await read()).toEqual(act);
  expect(await source.lockVerifiedAct(client, "another")).toBeNull();
  record = { ...act, actorId: "different" };
  expect(await read()).toBeNull();
  record = act;
  trusted = false;
  expect(await read()).toBeNull();
  trusted = true;
  current = false;
  expect(await read()).toBeNull();
});
