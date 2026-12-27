BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;
DO $$
DECLARE event uuid; principal text; source text;
BEGIN
  IF current_database()<>'gestoque_ci' OR session_user<>'ci_user' THEN
    RAISE EXCEPTION 'Disposable CI database required';
  END IF;
  INSERT INTO audit_events(actor_identity_id,tenant_id,entity_type,action,result)
    VALUES(gen_random_uuid(),'audit-ci','tenant_membership','establish_tenant_context','denied')
    RETURNING id INTO event;
  BEGIN
    UPDATE audit_events SET tenant_id='other' WHERE id=event;
    RAISE EXCEPTION 'Rewritten context';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    DELETE FROM audit_events WHERE id=event;
    RAISE EXCEPTION 'Removed context';
  EXCEPTION WHEN check_violation THEN NULL; END;
  FOREACH principal IN ARRAY ARRAY['anon','authenticated','gestoque_app','gestoque_audit_writer',
    'gestoque_identity_backend','gestoque_credentials','gestoque_identity_publisher','gestoque_root_context']
  LOOP
    FOREACH source IN ARRAY ARRAY['audit_history','audit_history_053','audit_events','root_context_events']
    LOOP
      IF has_table_privilege(principal,source,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') THEN
        RAISE EXCEPTION 'Unexpected direct access: % %',principal,source;
      END IF;
    END LOOP;
  END LOOP;
END;
$$;
ROLLBACK;
