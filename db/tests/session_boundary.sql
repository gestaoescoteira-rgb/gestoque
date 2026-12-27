BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;
DO $$
DECLARE who uuid:=gen_random_uuid(); sid uuid:=gen_random_uuid(); tenant text:=gen_random_uuid()::text;
BEGIN
  IF current_database()<>'gestoque_ci' OR session_user<>'ci_user' THEN
    RAISE EXCEPTION 'Disposable CI database required';
  END IF;
  IF has_function_privilege('gestoque_audit_writer','establish_authenticated_tenant_context(uuid,text)','EXECUTE')
    OR has_function_privilege('gestoque_audit_writer','tenant_context_054(uuid,text,uuid)','EXECUTE')
    OR NOT has_function_privilege('gestoque_audit_writer','establish_authenticated_tenant_context(uuid,text,uuid)','EXECUTE')
    THEN RAISE EXCEPTION 'Unexpected session privileges'; END IF;
  INSERT INTO tenant_memberships(tenant_id,identity_id,status,granted_by_identity_id)
    VALUES(tenant,who,'active',who);
  INSERT INTO auth.sessions(id,user_id) VALUES(sid,who);
  IF EXISTS(SELECT FROM establish_authenticated_tenant_context(who,tenant,NULL)) THEN
    RAISE EXCEPTION 'Missing session admitted';
  END IF;
  IF NOT EXISTS(SELECT FROM establish_authenticated_tenant_context(who,tenant,sid)) THEN
    RAISE EXCEPTION 'Current session denied';
  END IF;
  UPDATE auth.sessions SET not_after=clock_timestamp() WHERE id=sid;
  IF EXISTS(SELECT FROM establish_authenticated_tenant_context(who,tenant,sid)) THEN
    RAISE EXCEPTION 'Expired session admitted';
  END IF;
  IF (SELECT count(*) FROM audit_events WHERE actor_identity_id=who AND result='denied')<>2
    OR (SELECT count(*) FROM audit_events WHERE actor_identity_id=who AND result='succeeded')<>1
    THEN RAISE EXCEPTION 'Session audit mismatch'; END IF;
END;
$$;
ROLLBACK;
