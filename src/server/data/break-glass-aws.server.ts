import type { Client } from "pg";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import type { DesignationAct } from "@/domain/access/break-glass-designation";
import {
  signedActSource,
  type SignedOriginal,
  type DocumentTrust,
} from "./break-glass-documents.server";
import type { IncidentRegistry, Declaration } from "./break-glass-incident.server";

type Pointer = Readonly<{
  key: string;
  version: string;
  instrumentId: string;
  issuerId: string;
  keyArn: string;
  signature: Uint8Array;
}>;
type Purpose = Parameters<DocumentTrust["lockSigner"]>[3];

// Server-owned registry. Lock the current instrument, revocation status and
// independent institutional signer binding through transaction end. No cache.
export interface InstitutionalIndex extends Pick<IncidentRegistry, "lockDeclarationAuthority"> {
  lockPointer(c: Client, kind: "act" | "incident", id: string): Promise<Pointer | null>;
  lockBinding(
    c: Client,
    id: string,
    issuer: string,
    purpose: Purpose,
  ): Promise<{ keyArn: string; spkiSha256: string } | null>;
}

// Only the read subset of AWS SDK responses. No Sign, PutObject or IAM access.
export interface AwsReads {
  getObject(input: {
    Bucket: string;
    ExpectedBucketOwner: string;
    Key: string;
    VersionId: string;
  }): Promise<{
    VersionId?: string;
    DeleteMarker?: boolean;
    Body?: { transformToByteArray(): Promise<Uint8Array> };
  }>;
  describeKey(input: {
    KeyId: string;
  }): Promise<{ KeyMetadata?: { Arn?: string; KeyState?: string } }>;
  getPublicKey(input: { KeyId: string }): Promise<{
    KeyId?: string;
    KeyUsage?: string;
    KeySpec?: string;
    SigningAlgorithms?: string[];
    PublicKey?: Uint8Array;
  }>;
}

export function awsEvidence(
  index: InstitutionalIndex,
  aws: AwsReads,
  bucket: string,
  owner: string,
) {
  async function read<T extends DesignationAct | Declaration>(
    c: Client,
    kind: "act" | "incident",
    id: string,
  ): Promise<SignedOriginal<T> | null> {
    const p = await index.lockPointer(c, kind, id);
    if (
      !p ||
      !bucket ||
      !/^\d{12}$/.test(owner) ||
      !p.key ||
      !p.version ||
      p.version === "null" ||
      !p.instrumentId ||
      !p.issuerId ||
      !p.signature?.length
    )
      return null;
    const signature = new Uint8Array(p.signature);
    const response = await aws.getObject({
      Bucket: bucket,
      ExpectedBucketOwner: owner,
      Key: p.key,
      VersionId: p.version,
    });
    if (response.VersionId !== p.version || response.DeleteMarker || !response.Body) return null;
    const bytes = await response.Body.transformToByteArray();
    // S3 holds precisely the signed bytes, including the domain and purpose.
    const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    const envelope = JSON.parse(text);
    if (
      !Array.isArray(envelope) ||
      envelope.length !== 3 ||
      envelope[0] !== "gestoque.break-glass.v1" ||
      JSON.stringify(envelope) !== text
    )
      return null;
    const record = envelope[2];
    if (!record || record.instrumentId !== p.instrumentId || record.issuerId !== p.issuerId)
      return null;
    if (
      kind === "act"
        ? record.instrumentId !== id ||
          record.kind !== envelope[1] ||
          !["association", "mandate", "designation"].includes(record.kind)
        : record.intentEvidenceId !== id || envelope[1] !== "incident"
    )
      return null;
    const binding = await index.lockBinding(c, p.instrumentId, p.issuerId, envelope[1]);
    if (!binding || binding.keyArn !== p.keyArn) return null;
    return { record: Object.freeze(record), signature, encoding: "kms-der" };
  }
  const trust: DocumentTrust = {
    async lockSigner(c, id, issuer, purpose) {
      const binding = await index.lockBinding(c, id, issuer, purpose);
      if (!binding || !/^arn:aws:kms:[a-z0-9-]+:\d{12}:key\/[\w-]+$/.test(binding.keyArn))
        return null;
      const key = { KeyId: binding.keyArn };
      const k = await aws.getPublicKey(key);
      if (
        k.KeyId !== key.KeyId ||
        k.KeyUsage !== "SIGN_VERIFY" ||
        k.KeySpec !== "ECC_NIST_P256" ||
        !k.SigningAlgorithms?.includes("ECDSA_SHA_256") ||
        !k.PublicKey
      )
        return null;
      const spki = Buffer.from(k.PublicKey);
      if (createHash("sha256").update(spki).digest("hex") !== binding.spkiSha256) return null;
      const { KeyMetadata: live } = await aws.describeKey(key);
      if (live?.Arn !== key.KeyId || live.KeyState !== "Enabled") return null;
      return crypto.subtle.importKey(
        "spki",
        new Uint8Array(spki),
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["verify"],
      );
    },
  };
  const registry: IncidentRegistry = {
    ...trust,
    lockDeclaration: (c, id) => read<Declaration>(c, "incident", id),
    lockDeclarationAuthority: (c, id, i) => index.lockDeclarationAuthority(c, id, i),
  };
  return {
    acts: signedActSource({ lockCurrent: (c, id) => read<DesignationAct>(c, "act", id) }, trust),
    registry,
  };
}
