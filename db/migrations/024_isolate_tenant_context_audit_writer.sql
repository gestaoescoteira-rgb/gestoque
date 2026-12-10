BEGIN;

DROP FUNCTION IF EXISTS gestoque_stock.record_tenant_context_established(uuid);

-- Roles are cluster-wide and the audit login may already have been provisioned.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'gestoque_audit_writer') THEN
    CREATE ROLE gestoque_audit_writer NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
  END IF;
END;
$$;
GRANT USAGE ON SCHEMA gestoque_stock TO gestoque_audit_writer;

-- This capability belongs only to the authenticated backend connection.
-- Neither the actor nor the Tenant comes from caller-writable session settings.
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(p_identity uuid, p_tenant text)
RETURNS gestoque_stock.tenant_memberships
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
  membership gestoque_stock.tenant_memberships;
BEGIN
  SELECT m.* INTO membership
  FROM gestoque_stock.tenant_memberships m
  WHERE m.identity_id = p_identity
    AND m.tenant_id = p_tenant
    AND m.status = 'active'
    AND (m.valid_from IS NULL OR m.valid_from <= now())
    AND (m.valid_until IS NULL OR m.valid_until >= now())
  FOR SHARE OF m;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No unique active Tenant membership exists for this identity'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO gestoque_stock.audit_events
    (actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  VALUES
    (membership.identity_id, membership.tenant_id, 'tenant_membership',
     membership.id, 'establish_tenant_context', 'succeeded');

  RETURN membership;
END;
$$;

REVOKE ALL ON FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;
GRANT EXECUTE ON FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text)
  TO gestoque_audit_writer;

COMMIT;
