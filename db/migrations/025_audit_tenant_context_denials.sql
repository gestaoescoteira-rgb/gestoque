BEGIN;

-- A denied request has a requested Tenant but no established membership.
ALTER TABLE gestoque_stock.audit_events
  DROP CONSTRAINT audit_events_result_check,
  ALTER COLUMN entity_id DROP NOT NULL,
  ADD CONSTRAINT audit_events_result_check CHECK (
    (result = 'succeeded' AND entity_id IS NOT NULL) OR
    (result = 'denied' AND entity_id IS NULL)
  );

-- SETOF allows a denial to return zero rows, even for older callers.
DROP FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid, text);
CREATE FUNCTION gestoque_stock.establish_authenticated_tenant_context(p_identity uuid, p_tenant text)
RETURNS SETOF gestoque_stock.tenant_memberships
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
    INSERT INTO gestoque_stock.audit_events
      (actor_identity_id, tenant_id, entity_type, entity_id, action, result)
    VALUES
      (p_identity, p_tenant, 'tenant_membership', NULL, 'establish_tenant_context', 'denied');
    RETURN;
  END IF;

  INSERT INTO gestoque_stock.audit_events
    (actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  VALUES
    (membership.identity_id, membership.tenant_id, 'tenant_membership',
     membership.id, 'establish_tenant_context', 'succeeded');
  RETURN NEXT membership;
END;
$$;

REVOKE ALL ON FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;
GRANT EXECUTE ON FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text)
  TO gestoque_audit_writer;

COMMIT;
