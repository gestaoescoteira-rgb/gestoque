BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- No membership or operational permission is implied by an admission.
CREATE TABLE gestoque_stock.root_tenant_authorizations (
  basis uuid PRIMARY KEY CHECK (basis <> '00000000-0000-0000-0000-000000000000'),
  mandate_id uuid NOT NULL REFERENCES root_mandates(basis),
  tenant_id text NOT NULL CHECK (btrim(tenant_id)<>''),
  valid_from timestamptz NOT NULL,
  valid_until timestamptz NOT NULL,
  revoked_at timestamptz,
  CHECK (isfinite(valid_from) AND isfinite(valid_until) AND valid_from < valid_until)
);
CREATE UNIQUE INDEX one_root_tenant_authorization ON root_tenant_authorizations(mandate_id,tenant_id)
  WHERE revoked_at IS NULL;
ALTER TABLE root_tenant_authorizations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON root_tenant_authorizations FROM PUBLIC,anon,authenticated,gestoque_app;
CREATE TRIGGER root_tenant_revocation BEFORE UPDATE ON root_tenant_authorizations
  FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
CREATE TRIGGER root_tenant_history BEFORE DELETE OR TRUNCATE ON root_tenant_authorizations
  FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();

CREATE TABLE gestoque_stock.root_context_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL,
  actor_identity_id uuid NOT NULL,
  tenant_id text CHECK (btrim(tenant_id)<>''),
  mandate_id uuid REFERENCES root_mandates(basis),
  authorization_id uuid REFERENCES root_tenant_authorizations(basis),
  result text NOT NULL CHECK (result IN ('succeeded','denied')),
  CHECK (result='denied' OR (mandate_id IS NOT NULL AND
    ((tenant_id IS NULL)=(authorization_id IS NULL))))
);
ALTER TABLE root_context_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON root_context_events FROM PUBLIC,anon,authenticated,gestoque_app;
CREATE TRIGGER root_event_history BEFORE UPDATE OR DELETE OR TRUNCATE ON root_context_events
  FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();

-- Preserve all existing evidence and its original ACL. Both layers use
-- caller privileges, including when evaluating the added source.
ALTER VIEW gestoque_stock.audit_history RENAME TO audit_history_053;
CREATE VIEW gestoque_stock.audit_history WITH (security_invoker=true,security_barrier=true) AS
  SELECT * FROM audit_history_053
  UNION ALL
  SELECT 'root_context_events',id,occurred_at,actor_identity_id,tenant_id,
    'root_context',mandate_id,
    CASE WHEN tenant_id IS NULL THEN 'verify_root' ELSE 'enter_root_tenant' END,
    result,authorization_id FROM root_context_events;
REVOKE ALL ON audit_history FROM PUBLIC,anon,authenticated,gestoque_app,
  gestoque_audit_writer,gestoque_identity_backend,gestoque_identity_publisher,gestoque_credentials;

-- Private server boundary. No login or authority is provisioned here.
CREATE FUNCTION gestoque_stock.admit_root_context(who uuid,sid uuid,tenant text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE mandate uuid; scope root_tenant_authorizations; checked timestamptz;
  accepted boolean:=false; receipt uuid;
BEGIN
  IF who IS NULL OR sid IS NULL OR (tenant IS NOT NULL AND btrim(tenant)='') THEN
    RAISE EXCEPTION 'Invalid context';
  END IF;
  LOCK TABLE root_context_events IN ROW EXCLUSIVE MODE;
  mandate:=lock_root_identity(who,sid);
  IF mandate IS NOT NULL AND tenant IS NOT NULL THEN
    SELECT * INTO scope FROM root_tenant_authorizations
      WHERE mandate_id=mandate AND tenant_id=tenant AND revoked_at IS NULL FOR SHARE;
  END IF;
  -- Recheck the session and both deadlines after any wait on the scope.
  IF mandate IS NOT NULL AND session_after_cutoff(who,sid,NULL) THEN
    checked:=clock_timestamp();
    accepted:=EXISTS(SELECT FROM root_mandates WHERE basis=mandate AND valid_until>checked)
      AND (tenant IS NULL OR (scope.basis IS NOT NULL
        AND scope.valid_from<=checked AND checked<scope.valid_until));
  END IF;
  INSERT INTO root_context_events(occurred_at,actor_identity_id,tenant_id,mandate_id,authorization_id,result)
    VALUES(coalesce(checked,clock_timestamp()),who,tenant,mandate,scope.basis,
      CASE WHEN accepted THEN 'succeeded' ELSE 'denied' END) RETURNING id INTO receipt;
  IF accepted THEN RETURN receipt; END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION admit_root_context(uuid,uuid,text) FROM PUBLIC,anon,authenticated,gestoque_app;
CREATE ROLE gestoque_root_context NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
GRANT USAGE ON SCHEMA gestoque_stock TO gestoque_root_context;
GRANT EXECUTE ON FUNCTION admit_root_context(uuid,uuid,text) TO gestoque_root_context;
COMMIT;
