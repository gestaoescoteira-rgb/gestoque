import type { Client } from "pg";
import type { Monitor } from "./break-glass-incident.server";

type Alert = NonNullable<Awaited<ReturnType<Monitor["lockActiveObservation"]>>>;
type Binding = Readonly<
  Omit<Alert, "active"> & {
    job: string;
    instance: string;
    probe: string;
    configVersion: string;
  }
>;

// The registry must hold an independently attested incident/resource mapping
// and current status until transaction end. A public HTTP outage alone cannot
// attest a database incident. Never accept an endpoint from the request.
export function grafanaMonitor(
  lockMapping: (client: Client, incidentId: string) => Promise<Binding | null>,
  query: (promql: string) => Promise<unknown>,
): Monitor {
  return {
    async lockActiveObservation(c, id) {
      const b = await lockMapping(c, id);
      if (
        !b ||
        b.incidentId !== id ||
        !b.observationId ||
        !b.resource ||
        !b.job ||
        !b.instance ||
        !b.probe ||
        !b.configVersion ||
        !Number.isSafeInteger(b.validUntil) ||
        !Number.isSafeInteger(b.observedAt) ||
        b.validUntil <= b.observedAt
      )
        return null;
      const labels = ["job", "instance", "probe"]
        .map((key) => key + "=" + JSON.stringify(b[key as "job" | "instance" | "probe"]))
        .join(",");
      // A range vector preserves source sample timestamps. Do not use query
      // evaluation time as observation time or filter out recovering samples.
      const window = Math.ceil((b.validUntil - b.observedAt) / 1000);
      const response = (await query("probe_success{" + labels + "}[" + window + "s]")) as {
        status: string;
        warnings?: string[];
        data?: {
          resultType: string;
          result?: Array<{ metric: Record<string, string>; values: Array<[number, string]> }>;
        };
      } | null;
      if (
        response?.status !== "success" ||
        response.warnings?.length ||
        response.data?.resultType !== "matrix" ||
        response.data.result?.length !== 1
      )
        return null;
      const series = response.data.result[0];
      if (
        !series ||
        series.metric?.["__name__"] !== "probe_success" ||
        series.metric["job"] !== b.job ||
        series.metric["instance"] !== b.instance ||
        series.metric["probe"] !== b.probe ||
        series.metric["config_version"] !== b.configVersion ||
        !Array.isArray(series.values)
      )
        return null;
      let last = -Infinity;
      for (const sample of series.values) {
        if (
          !Array.isArray(sample) ||
          sample.length !== 2 ||
          !Number.isFinite(sample[0]) ||
          sample[0] <= last
        )
          return null;
        last = sample[0];
      }
      if (series.values.at(-1)?.[1] !== "0" || Math.round(last * 1000) !== b.observedAt)
        return null;
      const { incidentId, observationId, resource, context, tenantId, observedAt, validUntil } = b;
      return {
        incidentId,
        observationId,
        resource,
        context,
        tenantId,
        observedAt,
        validUntil,
        active: true,
      };
    },
  };
}
