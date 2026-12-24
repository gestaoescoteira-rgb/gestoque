BEGIN;

-- Preserve the existing owner, audit-writer grant and application restrictions.
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(p_identity uuid, p_tenant text)
RETURNS SETOF gestoque_stock.tenant_memberships
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
  membership gestoque_stock.tenant_memberships;
  checked_at timestamptz;
BEGIN
  SELECT m.* INTO membership
  FROM gestoque_stock.tenant_memberships m
  WHERE m.identity_id = p_identity
    AND m.tenant_id = p_tenant
    AND m.status = 'active'
    AND (m.valid_from IS NULL OR m.valid_from <= now())
    AND (m.valid_until IS NULL OR m.valid_until >= now())
  FOR SHARE OF m;

  -- now() is fixed at BEGIN. Recheck the locked row at the decision instant.
  checked_at := clock_timestamp();
  IF NOT FOUND
     OR membership.valid_from > checked_at
     OR membership.valid_until < checked_at THEN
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

COMMIT;
