BEGIN;
CREATE TABLE gestoque_stock.operation_authority_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  operation_code text NOT NULL CHECK (btrim(operation_code) <> ''),
  mode text NOT NULL CHECK (mode IN ('simple','dual','conditional','exceptional')),
  minimum_approvals integer NOT NULL CHECK (minimum_approvals >= 1),
  requires_condition boolean NOT NULL,
  configured_by_identity_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  CHECK (mode <> 'dual' OR minimum_approvals >= 2),
  CHECK (revoked_at IS NULL OR revoked_at >= created_at),
  UNIQUE (id, tenant_id, operation_code)
);
CREATE UNIQUE INDEX operation_authority_current_unique
  ON gestoque_stock.operation_authority_rules (tenant_id, operation_code)
  WHERE revoked_at IS NULL;
CREATE TABLE gestoque_stock.operation_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id uuid NOT NULL,
  tenant_id text NOT NULL,
  operation_code text NOT NULL,
  operation_instance_id uuid NOT NULL,
  approver_identity_id uuid NOT NULL,
  grant_id uuid NOT NULL REFERENCES gestoque_stock.operation_grants(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  FOREIGN KEY (rule_id, tenant_id, operation_code)
    REFERENCES gestoque_stock.operation_authority_rules(id, tenant_id, operation_code),
  UNIQUE (tenant_id, operation_code, operation_instance_id, approver_identity_id),
  CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);
ALTER TABLE gestoque_stock.operation_authority_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.operation_approvals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.operation_authority_rules, gestoque_stock.operation_approvals
  FROM PUBLIC, gestoque_app, anon, authenticated;
-- No application access until trusted operation-specific verification is implemented.
COMMIT;
