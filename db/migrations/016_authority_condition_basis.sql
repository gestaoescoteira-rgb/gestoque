BEGIN;
-- Institutional definitions are versioned; no default condition or exception is inferred.
CREATE TABLE gestoque_stock.authority_evidence_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id uuid NOT NULL,
  tenant_id text NOT NULL,
  operation_code text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('conditional','exceptional')),
  institutional_reference text NOT NULL CHECK (btrim(institutional_reference) <> ''),
  version integer NOT NULL CHECK (version > 0),
  configured_by_identity_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  CHECK (revoked_at IS NULL OR revoked_at >= created_at),
  FOREIGN KEY (rule_id, tenant_id, operation_code)
    REFERENCES gestoque_stock.operation_authority_rules(id, tenant_id, operation_code),
  UNIQUE (id, tenant_id, operation_code),
  UNIQUE (rule_id, kind, version)
);
CREATE TABLE gestoque_stock.reservation_authority_attestations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  definition_id uuid NOT NULL,
  tenant_id text NOT NULL,
  operation_code text NOT NULL,
  operation_instance_id uuid NOT NULL,
  verified_by_identity_id uuid NOT NULL,
  evidence_reference text NOT NULL CHECK (btrim(evidence_reference) <> ''),
  justification text NOT NULL CHECK (btrim(justification) <> ''),
  verified_at timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NOT NULL,
  revoked_at timestamptz,
  CHECK (valid_until > verified_at),
  CHECK (revoked_at IS NULL OR revoked_at >= verified_at),
  FOREIGN KEY (definition_id, tenant_id, operation_code)
    REFERENCES gestoque_stock.authority_evidence_definitions(id, tenant_id, operation_code),
  FOREIGN KEY (tenant_id, operation_code, operation_instance_id)
    REFERENCES gestoque_stock.reservation_authority_contexts(tenant_id, operation_code, operation_instance_id),
  UNIQUE (definition_id, tenant_id, operation_code, operation_instance_id)
);
ALTER TABLE gestoque_stock.authority_evidence_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.reservation_authority_attestations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.authority_evidence_definitions,
  gestoque_stock.reservation_authority_attestations FROM PUBLIC, gestoque_app, anon, authenticated;
-- Attestations are not authorization: trusted verification and segregation remain required.
COMMIT;
