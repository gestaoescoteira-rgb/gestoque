import type { Client } from "pg";
import type { BreakGlassIntent } from "@/domain/access/break-glass";
import type { InstitutionalActSource } from "./break-glass-designations.server";
import type { DiagnosticSource } from "./break-glass-diagnostic.server";
import {
  verifyOriginal,
  type DocumentTrust,
  type SignedOriginal,
} from "./break-glass-documents.server";

interface Alert {
  incidentId: string;
  observationId: string;
  resource: string;
  context: string;
  tenantId: string | null;
  active: boolean;
  observedAt: number;
  validUntil: number;
}
export interface Declaration extends Pick<
  BreakGlassIntent,
  | "incidentId"
  | "requestId"
  | "version"
  | "operation"
  | "resource"
  | "context"
  | "tenantId"
  | "scope"
> {
  instrumentId: string;
  issuerId: string;
  intentEvidenceId: string;
  observationId: string;
  issuedAt: number;
  validUntil: number;
  critical: boolean;
  ordinaryMeansInsufficient: boolean;
  justification: string;
}
// Each independent source must guarantee current standing through transaction
// end or return null. A generic security profile cannot establish competence.
export interface IncidentRegistry extends DocumentTrust {
  lockDeclaration(c: Client, evidenceId: string): Promise<SignedOriginal<Declaration> | null>;
  lockDeclarationAuthority(
    c: Client,
    issuerId: string,
    intent: BreakGlassIntent,
  ): Promise<{
    actorId: string;
    role: "owner" | "designated-security";
    validFrom: number;
    validUntil: number | null;
  } | null>;
}
export interface Monitor {
  lockActiveObservation(c: Client, incidentId: string): Promise<Alert | null>;
}

export function diagnosticSources(
  acts: InstitutionalActSource,
  registry: IncidentRegistry,
  monitor: Monitor,
): DiagnosticSource {
  return {
    lockVerifiedAct: (c, id) => acts.lockVerifiedAct(c, id),
    async lockIncident(c, i) {
      const signed = await registry.lockDeclaration(c, i.evidenceId);
      if (!signed) return null;
      const d = await verifyOriginal(c, registry, "incident", signed);
      if (
        !d ||
        !d.instrumentId ||
        !d.issuerId ||
        !d.observationId ||
        !d.justification?.trim() ||
        d.intentEvidenceId !== i.evidenceId ||
        d.requestId !== i.requestId ||
        d.version !== i.version ||
        d.incidentId !== i.incidentId ||
        d.operation !== i.operation ||
        d.resource !== i.resource ||
        d.context !== i.context ||
        d.tenantId !== i.tenantId ||
        d.scope !== i.scope ||
        d.critical !== true
      )
        return null;
      const auth = await registry.lockDeclarationAuthority(c, d.issuerId, i);
      if (
        !auth ||
        auth.actorId !== d.issuerId ||
        !["owner", "designated-security"].includes(auth.role)
      )
        return null;
      const alert = await monitor.lockActiveObservation(c, i.incidentId);
      if (
        alert?.active !== true ||
        alert.observationId !== d.observationId ||
        alert.incidentId !== i.incidentId ||
        alert.resource !== i.resource ||
        alert.context !== i.context ||
        alert.tenantId !== i.tenantId
      )
        return null;
      if (
        ![
          auth.validFrom,
          auth.validUntil === null ? d.validUntil : auth.validUntil,
          d.issuedAt,
          d.validUntil,
          alert.observedAt,
          alert.validUntil,
        ].every(Number.isSafeInteger) ||
        d.issuedAt < Math.max(alert.observedAt, auth.validFrom)
      )
        return null;
      const validUntil = Math.min(auth.validUntil ?? d.validUntil, d.validUntil, alert.validUntil);
      const {
        rows: [clock],
      } = await c.query<{ now: number }>(
        "SELECT floor(extract(epoch FROM clock_timestamp())*1000)::float8 AS now",
      );
      if (
        !clock ||
        !Number.isSafeInteger(clock.now) ||
        clock.now < d.issuedAt ||
        clock.now >= validUntil
      )
        return null;
      return {
        incidentId: d.incidentId,
        intentEvidenceId: d.intentEvidenceId,
        critical: true,
        ordinaryMeansInsufficient: d.ordinaryMeansInsufficient === true,
        validUntil,
      };
    },
  };
}
