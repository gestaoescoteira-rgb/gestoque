BEGIN;

CREATE TABLE gestoque_stock.membership_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES gestoque_stock.tenant_memberships(id),
  profile_code text NOT NULL CHECK (profile_code IN (
    'solicitante', 'chefe_secao', 'responsavel_estoque',
    'responsavel_financeiro', 'administracao_grupo', 'administrador_tenant'
  )),
  granted_by_identity_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);

CREATE UNIQUE INDEX membership_profiles_current_unique
  ON gestoque_stock.membership_profiles (membership_id, profile_code)
  WHERE revoked_at IS NULL;

ALTER TABLE gestoque_stock.membership_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.membership_profiles FROM PUBLIC, gestoque_app, anon, authenticated;

CREATE POLICY membership_profiles_context_read
  ON gestoque_stock.membership_profiles
  FOR SELECT TO gestoque_app
  USING (
    revoked_at IS NULL
    AND created_at <= now()
    AND EXISTS (
      SELECT 1 FROM gestoque_stock.tenant_memberships m
      WHERE m.id = membership_id
        AND m.identity_id::text = current_setting('gestoque.identity_id', true)
        AND m.tenant_id = current_setting('gestoque.tenant_id', true)
        AND m.status = 'active'
        AND (m.valid_from IS NULL OR m.valid_from <= now())
        AND (m.valid_until IS NULL OR m.valid_until >= now())
    )
  );

GRANT SELECT ON gestoque_stock.membership_profiles TO gestoque_app;
COMMIT;
