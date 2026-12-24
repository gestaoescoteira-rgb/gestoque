import type { Client } from "pg";
import { KeyObject, verify } from "node:crypto";
import type { DesignationAct } from "@/domain/access/break-glass-designation";
import type { InstitutionalActSource } from "./break-glass-designations.server";

// Trusted server ports only. The archive must hold the current, unsuperseded
// original and the trust registry must hold the independent signer binding
// (including revocation) until the caller's transaction ends.
export interface SignedOriginal<T> {
  readonly record: T;
  readonly signature: Uint8Array<ArrayBuffer>;
  readonly encoding?: "kms-der";
}
export interface DocumentTrust {
  lockSigner(
    client: Client,
    instrumentId: string,
    issuerId: string,
    purpose: "association" | "mandate" | "designation" | "incident",
  ): Promise<CryptoKey | null>;
}
export interface ActArchive {
  lockCurrent(client: Client, instrumentId: string): Promise<SignedOriginal<DesignationAct> | null>;
}

// Detached ES256 over the exact UTF-8 JSON representation. Domain separation
// prevents a declaration being interpreted as a designation or vice versa.
export async function verifyOriginal<T extends { instrumentId: string; issuerId: string }>(
  client: Client,
  trust: DocumentTrust,
  purpose: Parameters<DocumentTrust["lockSigner"]>[3],
  original: SignedOriginal<T>,
): Promise<Readonly<T> | null> {
  const record = Object.freeze({ ...original.record });
  const bytes = new TextEncoder().encode(
    JSON.stringify(["gestoque.break-glass.v1", purpose, record]),
  );
  const signature = new Uint8Array(original.signature);
  const encoding = original.encoding;
  const key = await trust.lockSigner(client, record.instrumentId, record.issuerId, purpose);
  if (
    !key ||
    key.type !== "public" ||
    key.algorithm.name !== "ECDSA" ||
    (key.algorithm as EcKeyAlgorithm).namedCurve !== "P-256"
  )
    return null;
  if (encoding === "kms-der") {
    return verify("sha256", bytes, { key: KeyObject.from(key), dsaEncoding: "der" }, signature)
      ? record
      : null;
  }
  return (await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, signature, bytes))
    ? record
    : null;
}

export function signedActSource(archive: ActArchive, trust: DocumentTrust): InstitutionalActSource {
  return {
    async lockVerifiedAct(client, id) {
      const original = await archive.lockCurrent(client, id);
      if (!original) return null;
      const act = Object.freeze({ ...original.record });
      if (act.instrumentId !== id || !["association", "mandate", "designation"].includes(act.kind))
        return null;
      // The existing designationWindow and sameInstrument checks bind every
      // field to the locked index, authority chain and historical event.
      return verifyOriginal(client, trust, act.kind, {
        ...original,
        record: act,
      });
    },
  };
}
