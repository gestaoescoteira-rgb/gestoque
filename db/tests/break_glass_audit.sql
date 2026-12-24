BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Force the audit insert to produce zero rows, only inside this rolled-back test.
CREATE FUNCTION pg_temp.skip_bg_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RETURN NULL; END $$;
CREATE TRIGGER skip_bg_audit BEFORE INSERT ON gestoque_stock.audit_events
  FOR EACH ROW WHEN (NEW.action='deny') EXECUTE FUNCTION pg_temp.skip_bg_audit();

DO $$
DECLARE
  req uuid := gen_random_uuid();
  original uuid := gen_random_uuid();
  refusal uuid := gen_random_uuid();
  approver uuid := gen_random_uuid();
  ref uuid := gen_random_uuid();
  t timestamptz := '2026-01-01 00:00:00+00';
  principal text;
BEGIN
  FOREACH principal IN ARRAY ARRAY['gestoque_app','gestoque_audit_writer','anon','authenticated'] LOOP
    IF has_table_privilege(principal,'gestoque_stock.break_glass_audit_history','SELECT')
       OR has_table_privilege(principal,'gestoque_stock.break_glass_reviews','SELECT') THEN
      RAISE EXCEPTION 'Exposed audit view to %', principal;
    END IF;
  END LOOP;
  INSERT INTO break_glass_requests VALUES
    (req,gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),'platform',NULL);
  INSERT INTO break_glass_intents VALUES
    (req,1,original,gen_random_uuid(),'fixture',true,true,'recovery','test','platform-fixture','E3',NULL);
  INSERT INTO break_glass_designation_refs VALUES (ref,approver,'owner');
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
      VALUES (req,1,refusal,'deny',approver,ref,'owner','fixture');
    RAISE EXCEPTION 'Unaudited refusal committed';
  EXCEPTION WHEN check_violation THEN NULL; END;
  IF EXISTS (SELECT FROM break_glass_events WHERE evidence_id=refusal)
    OR EXISTS (SELECT FROM audit_events WHERE entity_id=refusal)
    THEN RAISE EXCEPTION 'Partial effects after audit failure'; END IF;
  DROP TRIGGER skip_bg_audit ON gestoque_stock.audit_events;
  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
    VALUES (req,1,refusal,'deny',approver,ref,'owner','fixture');
  IF NOT EXISTS (SELECT FROM break_glass_audit_history WHERE request_id=req AND evidence_id=refusal
    AND tenant_id IS NULL AND context_kind='platform' AND actor_identity_id=approver
    AND action='deny' AND result='denied' AND NOT access_granted)
    THEN RAISE EXCEPTION 'Missing platform denial'; END IF;

  BEGIN
    UPDATE audit_events SET tenant_id='other' WHERE entity_id=refusal;
    RAISE EXCEPTION 'Mutable audit';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    DELETE FROM audit_events WHERE entity_id=original;
    RAISE EXCEPTION 'Removed audit';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    -- Include the dependent journal so PostgreSQL reaches the immutable
    -- history trigger instead of rejecting the FK dependency first.
    TRUNCATE gestoque_stock.audit_events, gestoque_stock.break_glass_custody,
      gestoque_stock.break_glass_custody_steps, gestoque_stock.break_glass_diagnostic_denials;
    RAISE EXCEPTION 'Truncated audit';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    INSERT INTO audit_events(entity_type,entity_id,action,result)
      VALUES ('break_glass_event',gen_random_uuid(),'expire','recorded');
    RAISE EXCEPTION 'Invented expiry';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    INSERT INTO audit_events(entity_type,entity_id,action,result)
      VALUES ('tenant_membership',NULL,'establish_tenant_context','denied');
    RAISE EXCEPTION 'Anonymous unscoped membership denial';
  EXCEPTION WHEN check_violation THEN NULL; END;

  IF EXISTS (
    SELECT FROM (VALUES
      (NULL::timestamptz,t+interval '24 hours','PENDING'),
      (NULL,t+interval '24 hours 1 microsecond','OVERDUE'),
      (t+interval '24 hours',t+interval '25 hours','REVIEWED'),
      (t+interval '24 hours 1 microsecond',t+interval '25 hours','REVIEWED_LATE')
    ) cases(reviewed,observed,expected)
    LEFT JOIN LATERAL break_glass_review_timing(t,reviewed,observed) timing ON true
    WHERE timing.status IS DISTINCT FROM expected OR due_at <> t+interval '24 hours'
  ) THEN RAISE EXCEPTION 'Incorrect review deadline'; END IF;
END $$;
ROLLBACK;
