BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;
DO $$
DECLARE
  who uuid:=gen_random_uuid(); sid uuid:=gen_random_uuid(); basis_id uuid:=gen_random_uuid();
BEGIN
  IF current_database()<>'gestoque_ci' OR session_user<>'ci_user' THEN
    RAISE EXCEPTION 'Disposable CI database required';
  END IF;
  INSERT INTO auth.sessions(id,user_id) VALUES(sid,who);
  IF lock_root_identity(who,sid) IS NOT NULL THEN RAISE EXCEPTION 'Implicit authority'; END IF;
  INSERT INTO root_mandates(basis,subject_id,valid_from,valid_until)
    VALUES(basis_id,who,now()-interval '1 minute',now()+interval '1 hour');
  BEGIN
    INSERT INTO root_mandates(basis,subject_id,valid_from,valid_until)
      VALUES(gen_random_uuid(),gen_random_uuid(),now(),now()+interval '1 hour');
    RAISE EXCEPTION 'Two current mandates';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  IF lock_root_identity(who,sid) IS DISTINCT FROM basis_id
    OR lock_root_identity(gen_random_uuid(),sid) IS NOT NULL
    OR lock_root_identity(who,gen_random_uuid()) IS NOT NULL
    OR has_function_privilege('gestoque_identity_backend','lock_root_identity(uuid,uuid)','EXECUTE')
    OR has_table_privilege('gestoque_identity_publisher','root_mandates','INSERT') THEN
    RAISE EXCEPTION 'Root principal or privileges';
  END IF;
  INSERT INTO root_tenant_authorizations VALUES
    (gen_random_uuid(),basis_id,'tenant-a',now(),now()+interval '1 hour',NULL);
  IF admit_root_context(who,sid,NULL) IS NULL OR admit_root_context(who,sid,'tenant-a') IS NULL
    OR admit_root_context(who,sid,'tenant-b') IS NOT NULL THEN RAISE EXCEPTION 'Scope mismatch'; END IF;
  UPDATE root_tenant_authorizations SET revoked_at=now() WHERE mandate_id=basis_id;
  IF admit_root_context(who,sid,'tenant-a') IS NOT NULL THEN RAISE EXCEPTION 'Revoked scope'; END IF;
  IF (SELECT count(*) FROM audit_history WHERE actor_identity_id=who AND entity_id=basis_id
      AND source='root_context_events' AND result='succeeded'
      AND ((tenant_id IS NULL AND action='verify_root' AND reference_id IS NULL)
        OR (tenant_id='tenant-a' AND action='enter_root_tenant' AND reference_id IS NOT NULL)))<>2
    OR (SELECT count(*) FROM audit_history WHERE actor_identity_id=who AND result='denied')<>2
    OR EXISTS(SELECT FROM tenant_memberships WHERE identity_id=who)
    OR has_table_privilege('gestoque_root_context','root_context_events','INSERT')
    OR NOT has_function_privilege('gestoque_root_context','admit_root_context(uuid,uuid,text)','EXECUTE')
    THEN RAISE EXCEPTION 'Audit or role isolation'; END IF;
  UPDATE root_mandates SET revoked_at=now() WHERE basis=basis_id;
  IF lock_root_identity(who,sid) IS NOT NULL THEN RAISE EXCEPTION 'Revoked mandate'; END IF;
END;
$$;
ROLLBACK;
