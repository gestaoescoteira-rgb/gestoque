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

-- No application read/write access until the authorization contract is implemented.
COMMIT;
