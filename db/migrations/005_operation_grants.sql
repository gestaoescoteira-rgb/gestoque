BEGIN;
CREATE TABLE gestoque_stock.operation_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_profile_id uuid NOT NULL REFERENCES gestoque_stock.membership_profiles(id),
  operation_code text NOT NULL CHECK (btrim(operation_code) <> ''),
  organizational_scope text NOT NULL CHECK (organizational_scope IN ('E0','E1','E2','E3','E4')),
  data_scope text NOT NULL CHECK (data_scope IN ('S0','S1','S2','S3','S4')),
  granted_by_identity_id uuid NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  revoked_at timestamptz,
  CHECK (valid_until IS NULL OR valid_until >= valid_from),
  CHECK (revoked_at IS NULL OR revoked_at >= valid_from)
);
CREATE INDEX operation_grants_profile_idx
  ON gestoque_stock.operation_grants (membership_profile_id, operation_code);
ALTER TABLE gestoque_stock.operation_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.operation_grants FROM PUBLIC, gestoque_app, anon, authenticated;
CREATE POLICY operation_grants_context_read ON gestoque_stock.operation_grants
  FOR SELECT TO gestoque_app USING (
    revoked_at IS NULL AND valid_from <= now()
    AND (valid_until IS NULL OR valid_until >= now())
    AND EXISTS (
      SELECT 1 FROM gestoque_stock.membership_profiles p
      WHERE p.id = membership_profile_id
    )
  );
GRANT SELECT ON gestoque_stock.operation_grants TO gestoque_app;
COMMIT;
