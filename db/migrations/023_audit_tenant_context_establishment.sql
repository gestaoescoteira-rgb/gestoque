BEGIN;

-- An independent snapshot of the verified context, so membership lifecycle
-- changes do not rewrite earlier events or grant access to the audit history.
CREATE TABLE gestoque_stock.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  actor_identity_id uuid NOT NULL,
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  entity_type text NOT NULL CHECK (entity_type = 'tenant_membership'),
  entity_id uuid NOT NULL,
  action text NOT NULL CHECK (action = 'establish_tenant_context'),
  result text NOT NULL CHECK (result = 'succeeded')
);

ALTER TABLE gestoque_stock.audit_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.audit_events FROM PUBLIC, gestoque_app, anon, authenticated;

CREATE FUNCTION gestoque_stock.record_tenant_context_established(p_membership uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
BEGIN
  INSERT INTO gestoque_stock.audit_events
    (actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  SELECT m.identity_id, m.tenant_id, 'tenant_membership', m.id, 'establish_tenant_context', 'succeeded'
  FROM gestoque_stock.tenant_memberships m
  WHERE m.id = p_membership
    AND m.identity_id::text = current_setting('gestoque.identity_id', true)
    AND m.tenant_id = current_setting('gestoque.tenant_id', true)
    AND m.status = 'active'
    AND (m.valid_from IS NULL OR m.valid_from <= now())
    AND (m.valid_until IS NULL OR m.valid_until >= now())
  FOR SHARE OF m;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tenant context could not be audited' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION gestoque_stock.record_tenant_context_established(uuid)
  FROM PUBLIC, gestoque_app, anon, authenticated;
GRANT EXECUTE ON FUNCTION gestoque_stock.record_tenant_context_established(uuid) TO gestoque_app;

COMMIT;
