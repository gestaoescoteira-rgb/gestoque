BEGIN;
DO $$
DECLARE
  actor uuid := gen_random_uuid();
  approver uuid := gen_random_uuid();
  member uuid;
  actor_member uuid;
  profile uuid;
  grant_id uuid;
  actor_grant uuid;
  rule_id uuid;
  instance uuid := gen_random_uuid();
  historical uuid := gen_random_uuid();
  n integer;
BEGIN
  INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
  VALUES(actor,'ci-context','active',actor) RETURNING id INTO member;
  actor_member := member;
  INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
  VALUES(member,'responsavel_estoque',actor) RETURNING id INTO profile;
  INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
  VALUES(profile,'CI-CONTEXT','E1','S1',actor) RETURNING id INTO actor_grant;
  INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
  VALUES(approver,'ci-context','active',actor) RETURNING id INTO member;
  INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
  VALUES(member,'responsavel_estoque',actor) RETURNING id INTO profile;
  INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
  VALUES(profile,'CI-CONTEXT','E1','S1',actor) RETURNING id INTO grant_id;
  INSERT INTO gestoque_stock.operation_authority_rules(tenant_id,operation_code,mode,minimum_approvals,requires_condition,configured_by_identity_id)
  VALUES('ci-context','CI-CONTEXT','simple',1,false,actor) RETURNING id INTO rule_id;
  INSERT INTO gestoque_stock.stock_reservations VALUES('ci-context','r','o','request','corr','fingerprint','active',now(),now());
  INSERT INTO gestoque_stock.stock_reservation_lines VALUES('ci-context','r','l','variant',NULL,NULL,10,10,0,0);
  INSERT INTO gestoque_stock.stock_reservation_events VALUES('ci-context','r','event',1,'corr',NULL,'reserved',10,now());
  INSERT INTO gestoque_stock.reservation_authority_contexts
  (tenant_id,operation_code,operation_instance_id,reservation_id,line_id,expected_status,expected_event_sequence,requested_quantity,organizational_scope,data_scope)
  VALUES('ci-context','CI-CONTEXT',instance,'r','l','active',1,5,'E1','S1'),
        ('ci-context','CI-CONTEXT',historical,'r','l','active',1,5,'E1','S1');
  INSERT INTO gestoque_stock.operation_approvals(rule_id,tenant_id,operation_code,operation_instance_id,approver_identity_id,grant_id,reservation_context_instance_id)
  VALUES(rule_id,'ci-context','CI-CONTEXT',instance,approver,grant_id,instance),
        (rule_id,'ci-context','CI-CONTEXT',historical,approver,grant_id,NULL);
  PERFORM set_config('gestoque.identity_id',actor::text,true);
  PERFORM set_config('gestoque.tenant_id','ci-context',true);
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',instance);
  IF n <> 1 THEN RAISE EXCEPTION 'CT01 valid evidence rejected'; END IF;
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_exact_reservation_authority('CI-CONTEXT',instance,'r','l',5,'E1','S1',actor_member,'responsavel_estoque');
  IF n <> 0 THEN RAISE EXCEPTION 'Missing resource assignment accepted'; END IF;
  INSERT INTO gestoque_stock.reservation_grant_resources VALUES(actor_grant,'ci-context','r','l'),(grant_id,'ci-context','r','l');
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_exact_reservation_authority('CI-CONTEXT',instance,'r','l',5,'E1','S1',actor_member,'responsavel_estoque');
  IF n <> 1 THEN RAISE EXCEPTION 'Exact resource evidence rejected'; END IF;
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_exact_reservation_authority('CI-CONTEXT',instance,'r','l',6,'E1','S1',actor_member,'responsavel_estoque');
  IF n <> 0 THEN RAISE EXCEPTION 'Changed request quantity accepted'; END IF;
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_exact_reservation_authority('CI-CONTEXT',instance,'r','other',5,'E1','S1',actor_member,'responsavel_estoque');
  IF n <> 0 THEN RAISE EXCEPTION 'Changed line accepted'; END IF;
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',historical);
  IF n <> 0 THEN RAISE EXCEPTION 'CT06 unbound approval accepted'; END IF;
  PERFORM set_config('gestoque.tenant_id','other-tenant',true);
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',instance);
  IF n <> 0 THEN RAISE EXCEPTION 'CT02 cross tenant evidence accepted'; END IF;
  PERFORM set_config('gestoque.tenant_id','ci-context',true);
  UPDATE gestoque_stock.operation_grants SET data_scope='S2' WHERE id=grant_id;
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',instance);
  IF n <> 0 THEN RAISE EXCEPTION 'CT05 mismatched scope accepted'; END IF;
  UPDATE gestoque_stock.operation_grants SET data_scope='S1' WHERE id=grant_id;
  UPDATE gestoque_stock.stock_reservation_lines SET fulfilled_quantity=6 WHERE tenant_id='ci-context';
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',instance);
  IF n <> 0 THEN RAISE EXCEPTION 'CT04 insufficient balance accepted'; END IF;
  UPDATE gestoque_stock.stock_reservation_lines SET fulfilled_quantity=0 WHERE tenant_id='ci-context';
  UPDATE gestoque_stock.stock_reservations SET status='closed' WHERE tenant_id='ci-context';
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',instance);
  IF n <> 0 THEN RAISE EXCEPTION 'CT03 stale status accepted'; END IF;
  UPDATE gestoque_stock.stock_reservations SET status='active' WHERE tenant_id='ci-context';
  INSERT INTO gestoque_stock.stock_reservation_events VALUES('ci-context','r','event2',2,'corr','l','fulfilled',1,now());
  SELECT count(approver_identity_id) INTO n FROM gestoque_stock.read_authority_evidence('CI-CONTEXT',instance);
  IF n <> 0 THEN RAISE EXCEPTION 'CT03 stale sequence accepted'; END IF;
END $$;
ROLLBACK;
