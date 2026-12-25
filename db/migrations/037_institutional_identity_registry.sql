BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- IMPL-008 / M1-001 and M1-002. The existing authenticated Supabase UUID
-- is the stable identity key, not an email, credential or Tenant membership.
-- This registry is intentionally not a source of operational authorization.
CREATE TABLE gestoque_stock.institutional_identities (
  identity_id uuid PRIMARY KEY,
  auth_provider text NOT NULL DEFAULT 'supabase' CHECK (auth_provider = 'supabase'),
  status text NOT NULL DEFAULT 'pre_registered' CHECK (status = 'pre_registered'),
  origin_tenant_id text NOT NULL CHECK (btrim(origin_tenant_id) <> ''),
  origin text NOT NULL DEFAULT 'administrative' CHECK (origin = 'administrative'),
  created_by_identity_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE TABLE gestoque_stock.institutional_identity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation text NOT NULL CHECK (operation IN ('M1-001', 'M1-002')),
  actor_identity_id uuid NOT NULL,
  target_identity_id uuid NOT NULL,
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  result text NOT NULL CHECK (result IN ('success', 'denied')),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

ALTER TABLE gestoque_stock.institutional_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.institutional_identity_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE
  gestoque_stock.institutional_identities, gestoque_stock.institutional_identity_events
  FROM PUBLIC, gestoque_app, gestoque_audit_writer, anon, authenticated;

-- No UPDATE/DELETE/TRUNCATE in this increment. Future lifecycle transitions
-- require a separate controlled implementation and preserve creation history.
CREATE FUNCTION gestoque_stock.prevent_institutional_identity_change()
RETURNS trigger LANGUAGE plpgsql
SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
BEGIN
  RAISE EXCEPTION 'Institutional identity history is immutable in this increment'
    USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER institutional_identity_immutable
  BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.institutional_identities
  FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();
CREATE TRIGGER institutional_identity_events_immutable
  BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.institutional_identity_events
  FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();

-- Owner-only, security invoker, internal persistence primitives. The caller
-- must supply a previously verified Supabase subject and trusted actor/context;
-- these functions do not authenticate them or establish institutional authority.
-- No role used by the Worker receives EXECUTE or table privileges.
CREATE FUNCTION gestoque_stock.register_institutional_identity(
  p_actor uuid, p_tenant text, p_subject uuid
)
RETURNS SETOF gestoque_stock.institutional_identities
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE
  entry institutional_identities%ROWTYPE;
  inserted boolean;
BEGIN
  IF p_actor IS NULL OR p_subject IS NULL OR p_tenant IS NULL OR btrim(p_tenant) = '' THEN
    RAISE EXCEPTION 'Invalid institutional registration context' USING ERRCODE = '22023';
  END IF;
  -- Do not reinterpret or auto-enroll legacy identities with existing links.
  -- Identical subjects cannot be duplicated even under concurrent insertion.
  INSERT INTO institutional_identities (identity_id, origin_tenant_id, created_by_identity_id)
    SELECT p_subject, p_tenant, p_actor
    WHERE NOT EXISTS (
      SELECT 1 FROM tenant_memberships WHERE identity_id = p_subject
    )
    ON CONFLICT (identity_id) DO NOTHING
    RETURNING * INTO entry;
  inserted := FOUND;
  INSERT INTO institutional_identity_events
    (operation, actor_identity_id, target_identity_id, tenant_id, result)
  VALUES ('M1-002', p_actor, p_subject, p_tenant,
          CASE WHEN inserted THEN 'success' ELSE 'denied' END);
  IF inserted THEN
    RETURN NEXT entry;
  END IF;
END;
$$;

-- The originating Tenant is provenance, never a membership or grant.
-- Consultations are strictly confined to that origin in this structural slice.
-- No cross-Tenant discovery or distinction between missing and foreign records.
CREATE FUNCTION gestoque_stock.consult_institutional_identity(
  p_actor uuid, p_tenant text, p_subject uuid
)
RETURNS SETOF gestoque_stock.institutional_identities
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE
  entry institutional_identities%ROWTYPE;
  matched boolean;
BEGIN
  IF p_actor IS NULL OR p_subject IS NULL OR p_tenant IS NULL OR btrim(p_tenant) = '' THEN
    RAISE EXCEPTION 'Invalid institutional consultation context' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO entry FROM institutional_identities
    WHERE identity_id = p_subject AND origin_tenant_id = p_tenant;
  matched := FOUND;
  INSERT INTO institutional_identity_events
    (operation, actor_identity_id, target_identity_id, tenant_id, result)
  VALUES ('M1-001', p_actor, p_subject, p_tenant,
          CASE WHEN matched THEN 'success' ELSE 'denied' END);
  IF matched THEN
    RETURN NEXT entry;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION
  gestoque_stock.prevent_institutional_identity_change(),
  gestoque_stock.register_institutional_identity(uuid, text, uuid),
  gestoque_stock.consult_institutional_identity(uuid, text, uuid)
  FROM PUBLIC, gestoque_app, gestoque_audit_writer, anon, authenticated;
COMMIT;
