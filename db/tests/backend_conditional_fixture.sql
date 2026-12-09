DO $$
DECLARE
  rid uuid;
  did uuid;
  gid uuid;
  verifier uuid := gen_random_uuid();
  mid uuid;
  pid uuid;
BEGIN
  UPDATE gestoque_stock.operation_authority_rules
    SET mode='conditional', requires_condition=true
    WHERE tenant_id='ci-backend-authority' RETURNING id INTO rid;
  INSERT INTO gestoque_stock.tenant_memberships(identity_id,tenant_id,status,granted_by_identity_id)
    VALUES(verifier,'ci-backend-authority','active',verifier) RETURNING id INTO mid;
  INSERT INTO gestoque_stock.membership_profiles(membership_id,profile_code,granted_by_identity_id)
    VALUES(mid,'responsavel_estoque',verifier) RETURNING id INTO pid;
  INSERT INTO gestoque_stock.operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id)
    VALUES(pid,'CI-CONTEXT','E3','S3',verifier) RETURNING id INTO gid;
  INSERT INTO gestoque_stock.reservation_grant_resources VALUES(gid,'ci-backend-authority','r','l');
  INSERT INTO gestoque_stock.authority_evidence_definitions(rule_id,tenant_id,operation_code,kind,institutional_reference,version,configured_by_identity_id)
    VALUES(rid,'ci-backend-authority','CI-CONTEXT','conditional','CI fixture only',1,verifier) RETURNING id INTO did;
  INSERT INTO gestoque_stock.authority_verifier_delegations(definition_id,grant_id,delegated_by_identity_id,valid_until)
    VALUES(did,gid,verifier,now()+interval '1 hour');
  INSERT INTO gestoque_stock.reservation_authority_attestations(definition_id,tenant_id,operation_code,operation_instance_id,verified_by_identity_id,evidence_reference,justification,valid_until,verifier_grant_id)
    VALUES(did,'ci-backend-authority','CI-CONTEXT','11111111-1111-4111-8111-111111111111',verifier,'CI evidence','CI justification',now()+interval '1 hour',gid);
END $$;
