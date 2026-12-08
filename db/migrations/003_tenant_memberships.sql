BEGIN;

CREATE TABLE gestoque_stock.tenant_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identity_id uuid NOT NULL,
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  status text NOT NULL CHECK (status IN ('active', 'inactive')),
  valid_from timestamptz,
  valid_until timestamptz,
  granted_by_identity_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (valid_from IS NULL OR valid_until IS NULL OR valid_until >= valid_from),
  UNIQUE (identity_id, tenant_id)
);

CREATE INDEX tenant_memberships_identity_status_idx
  ON gestoque_stock.tenant_memberships (identity_id, status);

REVOKE ALL ON gestoque_stock.tenant_memberships FROM PUBLIC;

ALTER TABLE gestoque_stock.tenant_memberships ENABLE ROW LEVEL SECURITY;

COMMIT;
