BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;

-- VINC-01..06. A separate PER-031 decision can enable only the original
-- invited link. Neither its grantor nor its validity can be changed here.
ALTER TABLE tenant_memberships DROP CONSTRAINT lifecycle_isolation,
 ADD CONSTRAINT lifecycle_isolation CHECK (identity_measure IS NULL OR
 (sessions_invalidated_at IS NOT NULL AND status='inactive'));

CREATE TABLE gestoque_stock.link_decisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), basis uuid NOT NULL UNIQUE,
 issuer_id uuid NOT NULL, actor_id uuid NOT NULL, tenant_id text NOT NULL,
 subject_id uuid NOT NULL CHECK(subject_id<>actor_id), membership_id uuid NOT NULL,
 activation_id uuid NOT NULL REFERENCES identity_acts(id),
 reactivation_id uuid REFERENCES identity_lifecycle_events(id),
 grant_id uuid NOT NULL REFERENCES operation_grants(id), reason text NOT NULL CHECK(btrim(reason)<>''),
 valid_from timestamptz NOT NULL DEFAULT clock_timestamp(),
 valid_until timestamptz NOT NULL CHECK(isfinite(valid_until) AND valid_until>valid_from),
 revoked_at timestamptz,
 FOREIGN KEY(tenant_id,membership_id,subject_id) REFERENCES tenant_memberships(tenant_id,id,identity_id)
);
CREATE TRIGGER immutable_link_decision BEFORE UPDATE ON link_decisions
 FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
CREATE TABLE gestoque_stock.link_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid NOT NULL, reference_id uuid NOT NULL,
 decision_id uuid REFERENCES link_decisions(id), membership_id uuid REFERENCES tenant_memberships(id),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(), prior_invalidation timestamptz,
 previous_status text, next_status text, result text NOT NULL CHECK(result IN ('denied','success')),
 CHECK((result='success' AND decision_id IS NOT NULL AND membership_id IS NOT NULL
 AND previous_status IS NOT DISTINCT FROM 'inactive' AND next_status IS NOT DISTINCT FROM 'active')
 OR (result='denied' AND previous_status IS NULL AND next_status IS NULL))
);
CREATE UNIQUE INDEX link_decision_once ON link_events(decision_id) WHERE result='success';
CREATE INDEX link_history ON link_events(membership_id,occurred_at DESC) WHERE result='success';
CREATE TRIGGER immutable_link_events BEFORE UPDATE OR DELETE OR TRUNCATE ON link_events
 FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();
ALTER TABLE link_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON link_decisions,link_events FROM PUBLIC,anon,authenticated,gestoque_app,gestoque_identity_backend,gestoque_audit_writer,gestoque_credentials;

-- A rotated token is not a new login. Only the provider's session creation
-- time can satisfy the cutoff. Never accept iat or a caller-supplied date.
CREATE FUNCTION gestoque_stock.session_after_cutoff(who uuid,sid uuid,cutoff timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF cutoff IS NULL THEN RETURN true; END IF;
 IF sid IS NULL THEN RETURN false; END IF;
 RETURN EXISTS(SELECT FROM auth.sessions s WHERE s.id=sid AND s.user_id=who
  AND s.created_at>cutoff AND s.created_at<=clock_timestamp()
  AND (s.not_after IS NULL OR s.not_after>clock_timestamp()));
END;
$$;

CREATE FUNCTION gestoque_stock.activate_invited_link(who uuid,ref uuid,sid uuid)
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
 PERFORM id FROM tenant_memberships WHERE tenant_id=d.tenant_id AND identity_id IN(who,d.subject_id)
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
 SELECT greatest(d.valid_from,admin.valid_from,p.created_at,g.valid_from,m.valid_from,act.valid_from,r.valid_from),
 least(d.valid_until,admin.valid_until,g.valid_until,m.valid_until,act.valid_until,o.valid_until,v.valid_until,r.valid_until),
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
 WHERE admin.identity_id=who AND admin.tenant_id=d.tenant_id AND admin.status='active'
  AND e.invitation_id=act.invitation_id AND e.intent_id=act.intent_id AND e.actor_id=m.granted_by_identity_id
  AND e.valid_from IS NOT DISTINCT FROM m.valid_from AND e.valid_until IS NOT DISTINCT FROM m.valid_until
 FOR SHARE OF p,g,association,root,r,manifest;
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


CREATE FUNCTION gestoque_stock.identity_session_current(sid uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE act identity_acts:=identity_scope(); link tenant_memberships;
BEGIN
 IF act.id IS NULL THEN RETURN false; END IF;
 SELECT * INTO link FROM tenant_memberships WHERE identity_id=act.actor_id AND tenant_id=act.tenant_id FOR SHARE;
 IF NOT FOUND THEN RETURN act.actor_id=act.subject_id; END IF;
 RETURN link.identity_measure IS NULL AND session_after_cutoff(act.actor_id,sid,link.sessions_invalidated_at);
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.identity_session_current(uuid),gestoque_stock.activate_invited_link(uuid,uuid,uuid),
 gestoque_stock.session_after_cutoff(uuid,uuid,timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.identity_session_current(uuid),gestoque_stock.activate_invited_link(uuid,uuid,uuid)
 TO gestoque_identity_backend;

-- Preserve the audited 047 evaluation behind the session barrier, including
-- calls from legacy clients that do not supply a provider session ID.
ALTER FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text) RENAME TO verified_tenant_context_047;
REVOKE ALL ON FUNCTION gestoque_stock.verified_tenant_context_047(uuid,text) FROM PUBLIC,gestoque_audit_writer;
CREATE FUNCTION gestoque_stock.establish_authenticated_tenant_context(who uuid,tenant text,sid uuid)
RETURNS SETOF gestoque_stock.tenant_memberships
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE m tenant_memberships; decision link_decisions; enabled_at timestamptz;
BEGIN
 PERFORM pg_advisory_xact_lock_shared(hashtextextended('invitation:'||a.invitation_id::text,0))
 FROM invited_activation_events a WHERE a.tenant_id=tenant AND a.subject_id=who
 AND a.operation='M1-004' AND a.result='success';
 SELECT * INTO m FROM tenant_memberships WHERE identity_id=who AND tenant_id=tenant FOR SHARE;
 IF m.id IS NOT NULL AND m.status='active' THEN
   SELECT e.occurred_at INTO enabled_at FROM link_events e
    WHERE e.membership_id=m.id AND e.result='success' ORDER BY e.occurred_at DESC LIMIT 1;
   IF enabled_at IS NOT NULL THEN
     SELECT d.* INTO decision FROM link_decisions d JOIN link_events e ON e.decision_id=d.id
      WHERE e.membership_id=m.id AND e.result='success' AND e.occurred_at=enabled_at FOR SHARE OF d;
   END IF;
   IF NOT session_after_cutoff(who,sid,m.sessions_invalidated_at)
      OR (enabled_at IS NOT NULL AND (decision.revoked_at IS NOT NULL OR NOT EXISTS(
        SELECT FROM invited_activation_events f WHERE f.decision_id=decision.activation_id
        AND f.operation='first_access_check' AND f.result='success' AND f.occurred_at>=enabled_at
        AND f.valid_until>clock_timestamp()))) THEN
     INSERT INTO audit_events(occurred_at,actor_identity_id,tenant_id,entity_type,action,result)
     VALUES(clock_timestamp(),who,tenant,'tenant_membership','establish_tenant_context','denied');
     RETURN;
   END IF;
 END IF;
 RETURN QUERY SELECT * FROM verified_tenant_context_047(who,tenant);
END;
$$;
CREATE FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text)
RETURNS SETOF gestoque_stock.tenant_memberships LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT * FROM gestoque_stock.establish_authenticated_tenant_context($1,$2,NULL::uuid)
$$;
REVOKE ALL ON FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text,uuid),
 gestoque_stock.establish_authenticated_tenant_context(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.establish_authenticated_tenant_context(uuid,text,uuid),
 gestoque_stock.establish_authenticated_tenant_context(uuid,text) TO gestoque_audit_writer;
COMMIT;
