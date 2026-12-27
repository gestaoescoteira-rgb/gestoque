BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- 032 protects the exceptional projection only. Ordinary context decisions
-- also remain append-only, even for a writer with table privileges.
-- This does not define a PEN-003 retention period or a purge procedure.
CREATE FUNCTION gestoque_stock.reject_audit_rewrite()
RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
  RAISE EXCEPTION 'Audit history is append-only' USING ERRCODE='23514';
END;
$$;
REVOKE ALL ON FUNCTION reject_audit_rewrite() FROM PUBLIC;
CREATE TRIGGER audit_events_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION reject_audit_rewrite();

REVOKE ALL ON audit_events,root_context_events,audit_history,audit_history_053
  FROM PUBLIC,anon,authenticated,gestoque_app,gestoque_identity_backend,
       gestoque_identity_publisher,gestoque_audit_writer,gestoque_credentials,gestoque_root_context;
COMMIT;
