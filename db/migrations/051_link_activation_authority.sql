-- VINC-06: recheck the exact M1-004 authority before M1-009, including
-- revalidation. Preserve the existing function ownership and EXECUTE ACL.
CREATE OR REPLACE FUNCTION gestoque_stock.activate_invited_link(who uuid,ref uuid,sid uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE d link_decisions; m tenant_memberships; act identity_acts; last_event identity_lifecycle_events;
 checked timestamptz; starts timestamptz; ends timestamptz; admin_cutoff timestamptz;
BEGIN
 <<validate>>
 BEGIN
 SELECT * INTO d FROM link_decisions WHERE id=ref AND actor_id=who AND revoked_at IS NULL FOR UPDATE;
 EXIT validate WHEN NOT FOUND OR current_setting('transaction_isolation')<>'read committed'
  OR EXISTS(SELECT FROM link_events WHERE decision_id=ref AND result='success');
 SELECT * INTO act FROM identity_acts WHERE id=d.activation_id AND action='M1-004'
  AND subject_id=d.subject_id AND tenant_id=d.tenant_id AND revoked_at IS NULL FOR SHARE;
 EXIT validate WHEN NOT FOUND;
 PERFORM pg_advisory_xact_lock(hashtextextended('invitation:'||act.invitation_id::text,0));
 PERFORM id FROM tenant_memberships WHERE tenant_id=d.tenant_id AND identity_id IN(who,d.subject_id,act.actor_id)
  ORDER BY id FOR UPDATE;
 SELECT * INTO m FROM tenant_memberships WHERE id=d.membership_id AND status='inactive';
 EXIT validate WHEN NOT FOUND OR m.identity_measure IN ('suspended','inactivated');
 SELECT * INTO last_event FROM identity_lifecycle_events e WHERE e.membership_id=m.id AND e.result='success'
  AND NOT EXISTS(SELECT FROM identity_lifecycle_events n WHERE n.previous_id=e.id);
 EXIT validate WHEN last_event.id IS DISTINCT FROM d.reactivation_id
  OR (last_event.id IS NULL AND (m.identity_measure IS NOT NULL OR m.sessions_invalidated_at IS NOT NULL))
  OR (last_event.id IS NOT NULL AND (last_event.action<>'reactivate' OR m.identity_measure IS DISTINCT FROM 'revalidation_required'
    OR last_event.occurred_at>d.valid_from OR NOT EXISTS(
      SELECT FROM identity_lifecycle_events b WHERE b.id=last_event.previous_id
       AND b.action IN ('suspend','inactivate') AND b.result='success'
       AND b.occurred_at=m.sessions_invalidated_at)));
 EXIT validate WHEN EXISTS(SELECT FROM membership_profiles WHERE membership_id=m.id AND revoked_at IS NULL);
 SELECT greatest(d.valid_from,admin.valid_from,p.created_at,g.valid_from,m.valid_from,act.valid_from,r.valid_from,issuer.valid_from,ip.created_at,ig.valid_from),
 least(d.valid_until,admin.valid_until,g.valid_until,m.valid_until,act.valid_until,o.valid_until,v.valid_until,r.valid_until,issuer.valid_until,ig.valid_until),
 admin.sessions_invalidated_at INTO starts,ends,admin_cutoff
 FROM tenant_memberships admin
 JOIN membership_profiles p ON p.membership_id=admin.id AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
 JOIN operation_grants g ON g.membership_profile_id=p.id AND g.id=d.grant_id AND g.operation_code='PER-031'
  AND g.organizational_scope='E3' AND g.data_scope='S2' AND g.revoked_at IS NULL
 JOIN invited_membership_events e ON e.membership_id=m.id AND e.operation='M1-008' AND e.result='success'
 JOIN identity_acts association ON association.id=e.proof_id AND association.revoked_at IS NULL
 JOIN institutional_invitation_events i ON i.issued_id=e.invitation_id
 JOIN identity_acts root ON root.id=i.proof_id AND root.revoked_at IS NULL
 JOIN onboarding_attestations r ON r.id=act.requirements_id AND r.revoked_at IS NULL
 JOIN onboarding_manifests manifest ON manifest.tenant_id=r.tenant_id AND manifest.revision=r.revision AND manifest.revoked_at IS NULL
 JOIN invited_activation_events o ON o.association_id=e.id AND o.operation='onboarding' AND o.result='success' AND o.requirements_id=r.id
 JOIN invited_activation_events v ON v.association_id=e.id AND v.operation='M1-004' AND v.result='success'
  AND v.decision_id=act.id AND v.requirements_id=r.id
 JOIN tenant_memberships issuer ON issuer.identity_id=v.actor_id AND issuer.tenant_id=d.tenant_id
  AND issuer.status='active' AND v.actor_id=act.actor_id
 JOIN membership_profiles ip ON ip.id=act.profile_id AND ip.membership_id=issuer.id
  AND ip.profile_code='administrador_tenant' AND ip.revoked_at IS NULL
 JOIN operation_grants ig ON ig.id=v.grant_id AND ig.id=act.grant_id AND ig.membership_profile_id=ip.id
  AND ig.operation_code='PER-030' AND ig.organizational_scope='E3' AND ig.data_scope='S2' AND ig.revoked_at IS NULL
 WHERE admin.identity_id=who AND admin.tenant_id=d.tenant_id AND admin.status='active'
  AND e.invitation_id=act.invitation_id AND e.intent_id=act.intent_id AND e.actor_id=m.granted_by_identity_id
  AND e.valid_from IS NOT DISTINCT FROM m.valid_from AND e.valid_until IS NOT DISTINCT FROM m.valid_until
 FOR SHARE OF p,g,ip,ig,association,root,r,manifest;
 EXIT validate WHEN NOT FOUND OR NOT session_after_cutoff(who,sid,admin_cutoff);
 checked:=clock_timestamp();
 EXIT validate WHEN checked<starts OR checked>=ends;
 UPDATE tenant_memberships SET status='active',identity_measure=NULL,updated_at=checked WHERE id=m.id;
 INSERT INTO link_events(actor_id,reference_id,decision_id,membership_id,occurred_at,prior_invalidation,previous_status,next_status,result)
 VALUES(who,ref,d.id,m.id,checked,m.sessions_invalidated_at,m.status,'active','success');
 RETURN true;
 END validate;
 INSERT INTO link_events(actor_id,reference_id,decision_id,membership_id,result) VALUES(who,ref,d.id,d.membership_id,'denied');
 RETURN false;
END;
$$;
