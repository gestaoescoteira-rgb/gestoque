BEGIN;

-- Preserve the dedicated writer's existing EXECUTE grant and the row lock.
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(p_identity uuid, p_tenant text)
RETURNS SETOF gestoque_stock.tenant_memberships
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
  membership gestoque_stock.tenant_memberships;
  recorded_membership uuid;
BEGIN
  SELECT m.* INTO membership
  FROM gestoque_stock.tenant_memberships m
  WHERE m.identity_id = p_identity
    AND m.tenant_id = p_tenant
    AND m.status = 'active'
    AND (m.valid_from IS NULL OR m.valid_from <= now())
    AND (m.valid_until IS NULL OR m.valid_until >= now())
  FOR SHARE OF m;

  -- INSERT acquires its target relation lock before evaluating the source.
  -- Use one instant for eligibility and the immutable event timestamp.
  WITH decision AS MATERIALIZED (SELECT clock_timestamp() AS checked_at)
  INSERT INTO gestoque_stock.audit_events
    (occurred_at, actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  SELECT checked_at, p_identity, p_tenant, 'tenant_membership', eligible_id,
         'establish_tenant_context', CASE WHEN eligible_id IS NULL THEN 'denied' ELSE 'succeeded' END
  FROM (
    SELECT checked_at,
           CASE WHEN (membership.valid_from IS NULL OR membership.valid_from <= checked_at)
                 AND (membership.valid_until IS NULL OR membership.valid_until >= checked_at)
                THEN membership.id END AS eligible_id
    FROM decision
  ) eligibility
  RETURNING entity_id INTO recorded_membership;

  IF recorded_membership IS NOT NULL THEN
    RETURN NEXT membership;
  END IF;
END;
$$;

COMMIT;
