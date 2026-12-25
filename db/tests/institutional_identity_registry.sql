BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- The structural catalog must not be reachable by any ordinary runtime role.
DO $$
DECLARE
  role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['gestoque_app','gestoque_audit_writer','anon','authenticated']
  LOOP
    IF has_table_privilege(role_name, 'gestoque_stock.institutional_identities', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
       OR has_table_privilege(role_name, 'gestoque_stock.institutional_identity_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
       OR has_function_privilege(role_name, 'gestoque_stock.register_institutional_identity(uuid,text,uuid)', 'EXECUTE')
       OR has_function_privilege(role_name, 'gestoque_stock.consult_institutional_identity(uuid,text,uuid)', 'EXECUTE')
    THEN
      RAISE EXCEPTION 'Unexpected institutional identity privilege for %', role_name;
    END IF;
  END LOOP;
END;
$$;

DO $$
DECLARE
  subject uuid := gen_random_uuid();
  actor uuid := gen_random_uuid();
BEGIN
  PERFORM register_institutional_identity(actor, 'ci-identity-origin', subject);
  BEGIN
    UPDATE institutional_identities SET created_by_identity_id = gen_random_uuid()
      WHERE identity_id = subject;
    RAISE EXCEPTION 'Creation history unexpectedly mutable';
  EXCEPTION WHEN SQLSTATE '55000' THEN NULL;
  END;
  BEGIN
    DELETE FROM institutional_identity_events WHERE target_identity_id = subject;
    RAISE EXCEPTION 'Audit history unexpectedly mutable';
  EXCEPTION WHEN SQLSTATE '55000' THEN NULL;
  END;
  BEGIN
    TRUNCATE institutional_identity_events;
    RAISE EXCEPTION 'Audit history unexpectedly truncatable';
  EXCEPTION WHEN SQLSTATE '55000' THEN NULL;
  END;
END;
$$;
ROLLBACK;
