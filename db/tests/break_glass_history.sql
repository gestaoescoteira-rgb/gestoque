BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

DO $$
DECLARE
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  applicant uuid := gen_random_uuid();
  executor uuid := gen_random_uuid();
  owner_id uuid := gen_random_uuid();
  other_id uuid := gen_random_uuid();
  custody_id uuid := gen_random_uuid();
  first_ref uuid := gen_random_uuid();
  second_ref uuid := gen_random_uuid();
  custody_ref uuid := gen_random_uuid();
  duplicate_ref uuid := gen_random_uuid();
  proof uuid := gen_random_uuid();
  revision uuid := gen_random_uuid();
  reviewer uuid := gen_random_uuid();
  review_ref uuid := gen_random_uuid();
  conflict uuid;
  conflict_ref uuid;
  rel text;
  principal text;
BEGIN
  FOREACH rel IN ARRAY ARRAY['break_glass_requests','break_glass_intents',
    'break_glass_designation_refs','break_glass_events'] LOOP
    FOREACH principal IN ARRAY ARRAY['gestoque_app','anon','authenticated','gestoque_audit_writer'] LOOP
      IF has_table_privilege(principal, 'gestoque_stock.' || rel,
        'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER') THEN
        RAISE EXCEPTION 'Direct access for % to %', principal, rel;
      END IF;
    END LOOP;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = ('gestoque_stock.' || rel)::regclass)
      THEN RAISE EXCEPTION 'RLS disabled on %', rel; END IF;
  END LOOP;

  INSERT INTO break_glass_requests VALUES
    (a, gen_random_uuid(), applicant, gen_random_uuid(), 'tenant', 'tenant-a'),
    (b, gen_random_uuid(), applicant, gen_random_uuid(), 'tenant', 'tenant-b');
  BEGIN
    INSERT INTO break_glass_requests VALUES
      (gen_random_uuid(), gen_random_uuid(), applicant, gen_random_uuid(), 'tenant', NULL);
    RAISE EXCEPTION 'Missing Tenant accepted';
  EXCEPTION WHEN check_violation THEN NULL; END;

  INSERT INTO break_glass_intents VALUES
    (a,1,gen_random_uuid(),executor,'fixture',true,true,'diagnosis','test','resource-a','E3',NULL),
    (b,1,gen_random_uuid(),executor,'fixture',true,true,'diagnosis','test','resource-b','E3',NULL);
  INSERT INTO break_glass_designation_refs VALUES
    (first_ref,owner_id,'owner'), (second_ref,other_id,'independent-approver'),
    (duplicate_ref,owner_id,'independent-approver'), (custody_ref,custody_id,'custodian'),
    (review_ref,reviewer,'reviewer');

  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
    VALUES (a,1,proof,'first',owner_id,first_ref,'owner');
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
      VALUES (b,2,gen_random_uuid(),'first',owner_id,first_ref,'owner');
    RAISE EXCEPTION 'Missing intent accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,access_granted)
      VALUES (b,1,gen_random_uuid(),'first',owner_id,first_ref,'owner',true);
    RAISE EXCEPTION 'Access flag accepted';
  EXCEPTION WHEN generated_always THEN NULL; END;
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
      VALUES (b,1,proof,'first',owner_id,first_ref,'owner');
    RAISE EXCEPTION 'Cross-Tenant replay accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
      VALUES (a,1,gen_random_uuid(),'second',other_id,duplicate_ref,'independent-approver');
    RAISE EXCEPTION 'Mismatched actor accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
      VALUES (a,1,gen_random_uuid(),'second',owner_id,duplicate_ref,'independent-approver');
    RAISE EXCEPTION 'Duplicate actor accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    UPDATE break_glass_intents SET resource_id = 'resource-b' WHERE request_id = a;
    RAISE EXCEPTION 'Resource mutated';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    DELETE FROM break_glass_events WHERE request_id = a;
    RAISE EXCEPTION 'History deleted';
  EXCEPTION WHEN check_violation THEN NULL; END;

  INSERT INTO break_glass_intents VALUES
    (a,2,revision,executor,'fixture',true,true,'diagnosis','test','new-resource','E3',NULL);
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
      VALUES (a,1,gen_random_uuid(),'second',other_id,second_ref,'independent-approver');
    RAISE EXCEPTION 'Superseded version accepted';
  EXCEPTION WHEN check_violation THEN NULL; END;
  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
    VALUES (a,2,gen_random_uuid(),'second',other_id,second_ref,'independent-approver');
  BEGIN
    INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,valid_until)
      VALUES (a,2,gen_random_uuid(),'release',custody_id,custody_ref,'custodian',clock_timestamp()+interval '10 min');
    RAISE EXCEPTION 'Release borrowed a previous approval';
  EXCEPTION WHEN check_violation THEN NULL; END;
  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity)
    VALUES (a,2,gen_random_uuid(),'first',owner_id,first_ref,'owner');
  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,valid_until)
    VALUES (a,2,gen_random_uuid(),'release',custody_id,custody_ref,'custodian',clock_timestamp()+interval '10 min');
  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
    VALUES (a,2,gen_random_uuid(),'revoke',owner_id,first_ref,'owner','fixture');
  IF NOT EXISTS (SELECT FROM break_glass_reviews WHERE request_id=a AND version=2
    AND status='PENDING' AND due_at=closed_at+interval '24 hours' AND NOT access_granted)
    THEN RAISE EXCEPTION 'Missing review obligation'; END IF;
  FOREACH conflict IN ARRAY ARRAY[owner_id, other_id, executor] LOOP
    conflict_ref := gen_random_uuid();
    INSERT INTO break_glass_designation_refs VALUES (conflict_ref,conflict,'reviewer');
    BEGIN
      INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
        VALUES (a,2,gen_random_uuid(),'review',conflict,conflict_ref,'reviewer','fixture');
      RAISE EXCEPTION 'Conflicting review accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
  END LOOP;
  BEGIN
    INSERT INTO break_glass_intents VALUES
      (a,3,gen_random_uuid(),executor,'fixture',true,true,'diagnosis','test','resource-a','E3',NULL);
    RAISE EXCEPTION 'Closed request reused';
  EXCEPTION WHEN check_violation THEN NULL; END;
  INSERT INTO break_glass_events(request_id,version,evidence_id,action,actor_id,designation_id,capacity,reason)
    VALUES (a,2,gen_random_uuid(),'review',reviewer,review_ref,'reviewer','fixture');
  IF NOT EXISTS (SELECT FROM break_glass_reviews WHERE request_id=a AND version=2
    AND reviewer_id=reviewer AND status='REVIEWED' AND state='REVOKED' AND NOT access_granted)
    THEN RAISE EXCEPTION 'Independent review lost'; END IF;
  IF (SELECT count(*) FROM break_glass_audit_history WHERE request_id=a) <> 8
     OR EXISTS (SELECT FROM break_glass_events e LEFT JOIN break_glass_audit_history h USING (evidence_id)
       WHERE e.request_id=a AND (h.audit_id IS NULL OR h.actor_identity_id IS DISTINCT FROM e.actor_id
         OR h.occurred_at <> e.recorded_at OR h.action <> e.action OR h.tenant_id IS DISTINCT FROM 'tenant-a'
         OR h.executor_id <> executor OR h.operation_code <> 'test' OR h.version <> e.version
         OR h.resource_id <> CASE e.version WHEN 1 THEN 'resource-a' ELSE 'new-resource' END))
    THEN RAISE EXCEPTION 'Inconsistent audit history'; END IF;
  IF EXISTS (SELECT FROM break_glass_events WHERE access_granted IS DISTINCT FROM false)
    OR (SELECT count(*) FROM break_glass_events WHERE request_id=a) <> 8
    OR (SELECT count(*) FROM break_glass_events WHERE request_id=b) <> 1
    OR EXISTS (SELECT FROM break_glass_intents WHERE request_id=a AND version=3)
    THEN RAISE EXCEPTION 'Unexpected effect or incomplete rollback'; END IF;
END $$;
ROLLBACK;
