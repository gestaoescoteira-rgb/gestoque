DO $$
DECLARE
  actor uuid := gen_random_uuid();
  approver uuid := gen_random_uuid();
  member uuid;
  profile uuid;
  grant_id uuid;
  actor_grant uuid;
  rule_id uuid;
  instance uuid := '11111111-1111-4111-8111-111111111111';
  historical uuid := gen_random_uuid();
BEGIN
  INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
  VALUES(actor,'ci-backend-authority','active',actor) RETURNING id INTO member;
  INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
  VALUES(member,'responsavel_estoque',actor) RETURNING id INTO profile;
  INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
  VALUES(profile,'CI-CONTEXT','E1','S1',actor) RETURNING id INTO actor_grant;
  INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
  VALUES(approver,'ci-backend-authority','active',actor) RETURNING id INTO member;
  INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
  VALUES(member,'responsavel_estoque',actor) RETURNING id INTO profile;
  INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
  VALUES(profile,'CI-CONTEXT','E1','S1',actor) RETURNING id INTO grant_id;
  INSERT INTO gestoque_stock.operation_authority_rules(tenant_id,operation_code,mode,minimum_approvals,requires_condition,configured_by_identity_id)
  VALUES('ci-backend-authority','CI-CONTEXT','simple',1,false,actor) RETURNING id INTO rule_id;
  INSERT INTO gestoque_stock.stock_reservations VALUES('ci-backend-authority','r','o','request','corr','fingerprint','active',now(),now());
  INSERT INTO gestoque_stock.stock_reservation_lines VALUES('ci-backend-authority','r','l','variant',NULL,NULL,10,10,0,0);
  INSERT INTO gestoque_stock.stock_reservation_events VALUES('ci-backend-authority','r','event',1,'corr',NULL,'reserved',10,now());
  INSERT INTO gestoque_stock.reservation_authority_contexts
  (tenant_id,operation_code,operation_instance_id,reservation_id,line_id,expected_status,expected_event_sequence,requested_quantity,organizational_scope,data_scope)
  VALUES('ci-backend-authority','CI-CONTEXT',instance,'r','l','active',1,5,'E1','S1'),
        ('ci-backend-authority','CI-CONTEXT',historical,'r','l','active',1,5,'E1','S1');
  INSERT INTO gestoque_stock.operation_approvals(rule_id,tenant_id,operation_code,operation_instance_id,approver_identity_id,grant_id,reservation_context_instance_id)
  VALUES(rule_id,'ci-backend-authority','CI-CONTEXT',instance,approver,grant_id,instance),
        (rule_id,'ci-backend-authority','CI-CONTEXT',historical,approver,grant_id,NULL);
  INSERT INTO gestoque_stock.reservation_grant_resources VALUES(actor_grant,'ci-backend-authority','r','l'),(grant_id,'ci-backend-authority','r','l');
END $$;
