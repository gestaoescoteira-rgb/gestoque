import { webcrypto, generateKeyPairSync, sign, createHash } from "node:crypto";
import { afterEach, it, vi, expect } from "vitest";
import type { Client } from "pg";
import { awsEvidence } from "./break-glass-aws.server";
import { grafanaMonitor } from "./break-glass-grafana.server";
import { diagnosticSources } from "./break-glass-incident.server";
import { BREAK_GLASS, type BreakGlassIntent } from "@/domain/access/break-glass";

afterEach(() => {
  vi.unstubAllGlobals();
});
it("verifies exact S3 bytes and KMS-format DER for acts and incident declarations against an independent observation", async () => {
  vi.stubGlobal("crypto", webcrypto);
  const c = { query: async () => ({ rows: [{ now: 12000 }] }) } as unknown as Client;
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const spki = publicKey.export({ type: "spki", format: "der" });
  const owner = "123456789012",
    keyArn = "arn:aws:kms:us-east-1:" + owner + ":key/fixture";
  const target = {
    incidentId: "incident",
    requestId: "request",
    version: 1,
    scope: "E3",
    context: "platform",
    tenantId: null,
    operation: "checkPostgresConnection",
    resource: "HYPERDRIVE",
    justification: "fixture",
    critical: true,
    ordinaryMeansInsufficient: true,
  } as const;
  const intent: BreakGlassIntent = {
    ...target,
    purpose: "diagnosis",
    evidenceId: "intent",
    requester: { kind: BREAK_GLASS, realIdentityId: "one" },
    executor: { kind: BREAK_GLASS, realIdentityId: "two" },
  };
  const act = {
    id: "act",
    instrumentId: "doc",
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
  const declaration = {
    ...target,
    instrumentId: "declaration",
    issuerId: "issuer",
    observationId: "obs",
    intentEvidenceId: "intent",
    issuedAt: 11000,
    validUntil: 18000,
  };
  function original(kind: string, record: typeof act | typeof declaration) {
    const bytes = new TextEncoder().encode(
      JSON.stringify(["gestoque.break-glass.v1", kind, record]),
    );
    return {
      bytes,
      pointer: {
        key: kind,
        version: "v1",
        instrumentId: record.instrumentId,
        issuerId: "issuer",
        keyArn,
        signature: sign("sha256", bytes, { key: privateKey, dsaEncoding: "der" }),
      },
    };
  }
  const a = original("association", act),
    d = original("incident", declaration);
  let version = "v1",
    state = "Enabled",
    hash = createHash("sha256").update(spki).digest("hex");
  const { acts, registry } = awsEvidence(
    {
      async lockPointer(client, kind) {
        expect(client).toBe(c);
        return kind === "act" ? a.pointer : d.pointer;
      },
      async lockBinding() {
        return { keyArn, spkiSha256: hash };
      },
      async lockDeclarationAuthority() {
        return { actorId: "issuer", role: "owner", validFrom: 1, validUntil: null };
      },
    },
    {
      async getObject(input) {
        expect(input).toMatchObject({
          Bucket: "private",
          ExpectedBucketOwner: owner,
          VersionId: "v1",
        });
        return {
          VersionId: version,
          Body: {
            async transformToByteArray() {
              return input.Key === "incident" ? d.bytes : a.bytes;
            },
          },
        };
      },
      async describeKey() {
        return { KeyMetadata: { Arn: keyArn, KeyState: state } };
      },
      async getPublicKey() {
        return {
          KeyId: keyArn,
          PublicKey: spki,
          KeySpec: "ECC_NIST_P256",
          KeyUsage: "SIGN_VERIFY",
          SigningAlgorithms: ["ECDSA_SHA_256"],
        };
      },
    },
    "private",
    owner,
  );
  const read = () => acts.lockVerifiedAct(c, "doc");
  expect(await read()).toEqual(act);
  version = "old";
  expect(await read()).toBeNull();
  version = "v1";
  state = "Disabled";
  expect(await read()).toBeNull();
  state = "Enabled";
  const labels = { job: "check", instance: "private-probe", probe: "independent" };
  const series = {
    metric: { ...labels, __name__: "probe_success", config_version: "2" },
    values: [[10, "0"]],
  };
  const monitor = grafanaMonitor(
    async () => ({
      ...labels,
      ...target,
      observationId: "obs",
      configVersion: "2",
      observedAt: 10000,
      validUntil: 15000,
    }),
    async (q) => {
      expect(q).toBe('probe_success{job="check",instance="private-probe",probe="independent"}[5s]');
      return { status: "success", data: { resultType: "matrix", result: [series] } };
    },
  );
  const assess = () => diagnosticSources(acts, registry, monitor).lockIncident(c, intent);
  expect(await assess()).toMatchObject({ critical: true, validUntil: 15000 });
  series.values.push([11, "1"]);
  expect(await assess()).toBeNull();
  series.values.pop();
  series.metric.config_version = "1";
  expect(await assess()).toBeNull();
  series.metric.config_version = "2";
  d.pointer.signature[0] = 0;
  expect(await assess()).toBeNull();
  hash = "untrusted";
  expect(await read()).toBeNull();
});
