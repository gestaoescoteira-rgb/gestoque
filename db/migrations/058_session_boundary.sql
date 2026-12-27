BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;

-- Require the managed Auth contract. No grants or changes to auth.sessions.
DO $$
BEGIN
  IF (SELECT count(*) FROM pg_attribute WHERE attrelid='auth.sessions'::regclass
      AND NOT attisdropped AND ((attname IN ('id','user_id') AND atttypid='uuid'::regtype)
      OR (attname IN ('created_at','not_after') AND atttypid='timestamptz'::regtype)))<>4 THEN
    RAISE EXCEPTION 'Incompatible Auth session columns';
  END IF;
  -- Exercise the actual SECURITY DEFINER query, including FOR SHARE.
  IF session_after_cutoff('00000000-0000-0000-0000-000000000000',
                          '00000000-0000-0000-0000-000000000000',NULL) IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Invalid session contract';
  END IF;
END;
$$;

-- Keep the legacy no-session path internal, never available to the Worker.
ALTER FUNCTION establish_authenticated_tenant_context(uuid,text,uuid) RENAME TO tenant_context_054;
REVOKE ALL ON FUNCTION tenant_context_054(uuid,text,uuid),
  establish_authenticated_tenant_context(uuid,text) FROM PUBLIC,gestoque_audit_writer;
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text)
RETURNS SETOF gestoque_stock.tenant_memberships LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
  SELECT * FROM gestoque_stock.tenant_context_054($1,$2,NULL::uuid)
$$;

CREATE FUNCTION gestoque_stock.establish_authenticated_tenant_context(who uuid,tenant text,sid uuid)
RETURNS SETOF gestoque_stock.tenant_memberships LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE member tenant_memberships;
BEGIN
  IF sid IS NOT NULL AND sid <> '00000000-0000-0000-0000-000000000000' THEN
    BEGIN
      SELECT * INTO member FROM tenant_context_054(who,tenant,sid);
      IF NOT FOUND THEN RETURN; END IF;
      -- A wait on the audit table can outlast the session deadline. Undo
      -- the whole successful decision before appending the refusal.
      IF NOT session_after_cutoff(who,sid,member.sessions_invalidated_at) THEN
        RAISE EXCEPTION 'Session elapsed' USING ERRCODE='GS401';
      END IF;
      RETURN NEXT member;
      RETURN;
    EXCEPTION WHEN SQLSTATE 'GS401' THEN NULL;
    END;
  END IF;
  INSERT INTO audit_events(actor_identity_id,tenant_id,entity_type,action,result)
    VALUES(who,tenant,'tenant_membership','establish_tenant_context','denied');
END;
$$;
REVOKE ALL ON FUNCTION establish_authenticated_tenant_context(uuid,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION establish_authenticated_tenant_context(uuid,text,uuid) TO gestoque_audit_writer;
COMMIT;
