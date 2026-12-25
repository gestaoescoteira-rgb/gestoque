BEGIN;
SET LOCAL search_path=pg_catalog,gestoque_stock,pg_temp;

-- Independent admission of verified institutional acts. No Worker role may
-- issue, amend or withdraw them. Principal administrators are out of scope.
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='gestoque_identity_backend') THEN
 CREATE ROLE gestoque_identity_backend NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
 END IF;
END; $$;
GRANT USAGE ON SCHEMA gestoque_stock TO gestoque_identity_backend;
CREATE TABLE gestoque_stock.identity_acts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 basis uuid NOT NULL UNIQUE,
 issuer_id uuid NOT NULL,
 actor_id uuid NOT NULL,
 subject_id uuid NOT NULL,
 tenant_id text NOT NULL CHECK(btrim(tenant_id)<>''),
 action text NOT NULL CHECK(action IN ('M1-001','M1-002','M1-008','M1-004','M1-020','M1-021','M1-022','M1-023','M1-024','M1-025','onboarding','first_access_check','suspend','inactivate','reactivate')),
 reason text NOT NULL CHECK(btrim(reason)<>''),
 target_kind text NOT NULL CHECK(target_kind='ordinary'),
 profile_id uuid REFERENCES membership_profiles(id),
 grant_id uuid REFERENCES operation_grants(id),
 invitation_id uuid,
 intent_id uuid,
 membership_id uuid,
 link_from timestamptz,
 link_until timestamptz,
 previous_id uuid,
 resolution_id uuid,
 requirements_id uuid,
 activation_id uuid REFERENCES identity_acts(id),
 valid_from timestamptz NOT NULL DEFAULT clock_timestamp(),
 valid_until timestamptz NOT NULL CHECK(isfinite(valid_until) AND valid_until>valid_from),
 revoked_at timestamptz,
 FOREIGN KEY(tenant_id,membership_id,subject_id) REFERENCES tenant_memberships(tenant_id,id,identity_id),
 FOREIGN KEY(tenant_id,membership_id,subject_id,previous_id) REFERENCES identity_lifecycle_events(tenant_id,membership_id,subject_id,id),
 CHECK((actor_id=subject_id AND action IN ('M1-021','M1-025','onboarding','first_access_check') AND profile_id IS NULL AND grant_id IS NULL)
 OR (actor_id<>subject_id AND action NOT IN ('M1-025','onboarding','first_access_check') AND profile_id IS NOT NULL)),
 CHECK((action IN ('M1-001','M1-002','M1-008','M1-004','suspend','inactivate','reactivate'))=(grant_id IS NOT NULL)),
 CHECK((action IN ('suspend','inactivate','reactivate'))=(membership_id IS NOT NULL)),
 CHECK(action='M1-008' OR (link_from IS NULL AND link_until IS NULL)),
 CHECK(link_from IS NULL OR link_until IS NULL OR link_from<link_until),
 CHECK((action='reactivate')=(resolution_id IS NOT NULL)),
 CHECK((action='first_access_check')=(activation_id IS NOT NULL)),
 CHECK((action IN ('onboarding','M1-004','first_access_check'))=(requirements_id IS NOT NULL)),
 CHECK((invitation_id IS NULL)=(intent_id IS NULL)),
 CHECK((action IN ('M1-001','M1-002','suspend','inactivate','reactivate'))=(invitation_id IS NULL))
);

-- Each manifest represents only mandatory items from an official revision.
-- An empty manifest still requires an independent attestation.
CREATE TABLE gestoque_stock.onboarding_manifests (
 tenant_id text NOT NULL, revision text NOT NULL CHECK(btrim(revision)<>''),
 basis uuid NOT NULL UNIQUE, required_items text[] NOT NULL,
 revoked_at timestamptz, PRIMARY KEY(tenant_id,revision)
);
CREATE TABLE gestoque_stock.onboarding_attestations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 tenant_id text NOT NULL, subject_id uuid NOT NULL, invitation_id uuid NOT NULL, intent_id uuid NOT NULL,
 issuer_id uuid NOT NULL, basis uuid NOT NULL UNIQUE,
 revision text NOT NULL CHECK(btrim(revision)<>''),
 FOREIGN KEY(tenant_id,revision) REFERENCES onboarding_manifests(tenant_id,revision),
 confirmed_items text[] NOT NULL,
 valid_from timestamptz NOT NULL DEFAULT clock_timestamp(),
 valid_until timestamptz NOT NULL CHECK(isfinite(valid_until) AND valid_until>valid_from),
 revoked_at timestamptz,
 UNIQUE(tenant_id,subject_id,invitation_id,intent_id,id),
 FOREIGN KEY(invitation_id,tenant_id,subject_id,intent_id)
 REFERENCES institutional_invitation_events(accepted_id,tenant_id,recipient_id,intent_id)
);
ALTER TABLE identity_acts ADD FOREIGN KEY(tenant_id,subject_id,invitation_id,intent_id,requirements_id)
 REFERENCES onboarding_attestations(tenant_id,subject_id,invitation_id,intent_id,id);

CREATE FUNCTION gestoque_stock.only_identity_revocation() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 IF OLD.revoked_at IS NOT NULL OR NEW.revoked_at IS NULL OR
    (to_jsonb(NEW)-'revoked_at') IS DISTINCT FROM (to_jsonb(OLD)-'revoked_at') THEN
   RAISE EXCEPTION 'Immutable evidence' USING ERRCODE='55000';
 END IF;
 NEW.revoked_at:=clock_timestamp();
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.only_identity_revocation() FROM PUBLIC;
CREATE TRIGGER immutable_manifest BEFORE UPDATE ON onboarding_manifests FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
ALTER TABLE onboarding_manifests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON onboarding_manifests FROM PUBLIC,gestoque_identity_backend,anon,authenticated,gestoque_app,gestoque_audit_writer;
CREATE TRIGGER immutable_act BEFORE UPDATE ON identity_acts FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
CREATE TRIGGER immutable_attestation BEFORE UPDATE ON onboarding_attestations FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();

CREATE TABLE gestoque_stock.identity_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tx xid8 NOT NULL DEFAULT pg_current_xact_id(),
 actor_id uuid NOT NULL, reference_id uuid NOT NULL, act_id uuid REFERENCES identity_acts,
 deadline timestamptz,
 access_event uuid UNIQUE REFERENCES invited_activation_events(id),
 result text NOT NULL CHECK(result IN ('denied','admitted','success','delivery_confirmed','delivery_unconfirmed')),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE UNIQUE INDEX one_admission ON identity_attempts(tx) WHERE result='admitted';
CREATE UNIQUE INDEX consumed_identity_act ON identity_attempts(act_id) WHERE result='success';
CREATE TRIGGER immutable_attempts BEFORE UPDATE OR DELETE OR TRUNCATE ON identity_attempts
 FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();
ALTER TABLE identity_acts ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_attestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON identity_acts,onboarding_attestations,identity_attempts FROM PUBLIC,gestoque_identity_backend,anon,authenticated,gestoque_app,gestoque_audit_writer;


CREATE FUNCTION gestoque_stock.identity_scope() RETURNS gestoque_stock.identity_acts
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
 SELECT a.* FROM identity_attempts h JOIN identity_acts a ON a.id=h.act_id
 WHERE h.tx=pg_current_xact_id_if_assigned() AND h.result='admitted' AND NOT EXISTS (SELECT FROM identity_attempts done WHERE done.tx=h.tx AND done.result IN ('success','denied'))
$$;

CREATE FUNCTION gestoque_stock.begin_identity_action(who uuid, ref uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE
 a identity_acts; authority identity_acts; req onboarding_attestations;
 deadline timestamptz; ends timestamptz; at_time timestamptz; address text; purpose text;
BEGIN
 IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'Invalid isolation'; END IF;
 <<validation>>
 BEGIN
 SELECT * INTO a FROM identity_acts WHERE id=ref AND actor_id=who AND revoked_at IS NULL FOR UPDATE;
 EXIT validation WHEN NOT FOUND OR EXISTS(SELECT FROM identity_attempts WHERE act_id=ref AND result='success');
 deadline:=least(a.valid_until,a.link_until);
 EXIT validation WHEN a.valid_from>clock_timestamp();
 IF a.invitation_id IS NOT NULL THEN
   PERFORM pg_advisory_xact_lock(hashtextextended('invitation:'||a.invitation_id::text,0));
   IF a.action='M1-020' THEN purpose:=a.reason;
   ELSE
     SELECT e.purpose INTO purpose FROM institutional_invitation_events e
     JOIN identity_acts root ON root.id=e.proof_id AND root.action='M1-020'
     WHERE e.issued_id=a.invitation_id AND e.recipient_id=a.subject_id AND e.tenant_id=a.tenant_id
       AND e.intent_id=a.intent_id AND root.revoked_at IS NULL FOR SHARE OF root;
     EXIT validation WHEN NOT FOUND;
   END IF;
 END IF;
 IF a.action NOT IN ('suspend','inactivate','M1-001') THEN
   SELECT u.email INTO address FROM auth.users u WHERE u.id=a.subject_id AND u.is_anonymous=false
     AND u.deleted_at IS NULL AND u.email_confirmed_at IS NOT NULL AND btrim(u.email)<>'' FOR SHARE;
   EXIT validation WHEN NOT FOUND;
 END IF;
 IF a.requirements_id IS NOT NULL THEN
   SELECT r.* INTO req FROM onboarding_attestations r JOIN onboarding_manifests manifest USING(tenant_id,revision)
    WHERE manifest.revoked_at IS NULL AND r.id=a.requirements_id AND r.revoked_at IS NULL
    AND r.valid_from<=clock_timestamp() AND manifest.required_items<@r.confirmed_items
    AND r.confirmed_items<@manifest.required_items FOR SHARE;
   EXIT validation WHEN NOT FOUND;
   deadline:=least(deadline,req.valid_until);
 END IF;
 authority:=a;
 IF a.action='first_access_check' THEN
   SELECT * INTO authority FROM identity_acts d WHERE d.id=a.activation_id AND d.action='M1-004'
    AND d.tenant_id=a.tenant_id AND d.subject_id=a.subject_id AND d.requirements_id=a.requirements_id
    AND d.invitation_id=a.invitation_id AND d.intent_id=a.intent_id AND d.revoked_at IS NULL
    AND d.valid_from<=clock_timestamp() FOR SHARE;
   EXIT validation WHEN NOT FOUND;
   deadline:=least(deadline,authority.valid_until);
 END IF;
 IF authority.actor_id<>a.subject_id THEN
   -- Match the existing order for reciprocal lifecycle decisions.
   PERFORM id FROM tenant_memberships WHERE tenant_id=a.tenant_id
     AND identity_id IN (authority.actor_id,a.subject_id) ORDER BY id FOR UPDATE;
   SELECT coalesce(m.valid_until,'infinity') INTO ends FROM tenant_memberships m
    JOIN membership_profiles p ON p.membership_id=m.id
    WHERE p.id=authority.profile_id AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
    AND m.identity_id=authority.actor_id AND m.tenant_id=a.tenant_id AND m.status='active'
    AND greatest(m.valid_from,p.created_at)<=clock_timestamp() FOR SHARE OF m,p;
   EXIT validation WHEN NOT FOUND;
   deadline:=least(deadline,ends);
   IF authority.grant_id IS NOT NULL THEN
     SELECT coalesce(g.valid_until,'infinity') INTO ends FROM operation_grants g WHERE g.id=authority.grant_id
       AND g.membership_profile_id=authority.profile_id AND g.revoked_at IS NULL
       AND g.valid_from<=clock_timestamp() AND g.organizational_scope='E3' AND g.data_scope='S2'
       AND g.operation_code=CASE WHEN a.action='M1-008' THEN 'PER-031' ELSE 'PER-030' END FOR SHARE;
     EXIT validation WHEN NOT FOUND;
     deadline:=least(deadline,ends);
   END IF;
 END IF;
 at_time:=clock_timestamp();
 EXIT validation WHEN at_time>=deadline;
 INSERT INTO identity_attempts(actor_id,reference_id,act_id,result,deadline) VALUES(who,ref,ref,'admitted',deadline);
 RETURN to_jsonb(a)||jsonb_build_object('deadline',deadline,'purpose',purpose,
   'address',CASE WHEN a.action IN ('M1-020','M1-022','M1-023') THEN address END,
   'authorizer',authority.actor_id,'authorization',authority.id,'authority_grant',authority.grant_id);
 END validation;
 INSERT INTO identity_attempts(actor_id,reference_id,result) VALUES(who,ref,'denied');
 RETURN NULL;
END;
$$;

CREATE FUNCTION gestoque_stock.finish_identity_action(ok boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE a identity_acts:=identity_scope(); verified uuid;
BEGIN
 IF a.id IS NULL OR (ok AND clock_timestamp()>=(SELECT deadline FROM identity_attempts WHERE tx=pg_current_xact_id() AND result='admitted')) THEN RAISE EXCEPTION 'Invalid or expired action'; END IF;
 IF ok AND a.action='first_access_check' THEN
   SELECT f.id INTO STRICT verified FROM invited_activation_events f
   JOIN identity_attempts h ON h.tx=pg_current_xact_id() AND h.result='admitted' AND h.act_id=a.id
   WHERE f.operation='first_access_check' AND f.result='success' AND f.occurred_at>=h.occurred_at
     AND f.actor_id=a.actor_id AND f.subject_id=a.subject_id AND f.tenant_id=a.tenant_id
     AND f.decision_id=a.activation_id AND f.requirements_id=a.requirements_id;
 END IF;
 INSERT INTO identity_attempts(actor_id,reference_id,act_id,result,access_event)
 VALUES(a.actor_id,a.id,a.id,CASE WHEN ok THEN 'success' ELSE 'denied' END,verified);
END;
$$;
CREATE UNIQUE INDEX identity_delivery_once ON identity_attempts(act_id)
 WHERE result IN ('delivery_confirmed','delivery_unconfirmed');
CREATE FUNCTION gestoque_stock.lock_invitation_delivery(ref uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE a identity_acts; address text;
BEGIN
 SELECT * INTO a FROM identity_acts WHERE id=ref AND revoked_at IS NULL
 AND action IN ('M1-020','M1-022','M1-023') FOR SHARE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('invitation:'||a.invitation_id::text,0));
 SELECT u.email INTO address FROM auth.users u
 JOIN institutional_invitation_events e ON e.recipient_id=u.id
 JOIN institutional_invitation_events original ON original.issued_id=e.invitation_id
 JOIN identity_acts root ON root.id=original.proof_id AND root.revoked_at IS NULL
 WHERE e.proof_id=ref AND e.invitation_id=a.invitation_id AND e.result='success'
   AND e.valid_until>clock_timestamp() AND a.valid_until>clock_timestamp()
   AND u.deleted_at IS NULL AND u.email_confirmed_at IS NOT NULL AND NOT u.is_anonymous
   AND NOT EXISTS(SELECT FROM institutional_invitation_events n WHERE n.previous_id=e.id AND n.operation<>'M1-021')
   AND EXISTS(SELECT FROM identity_attempts WHERE act_id=ref AND result='success')
   AND NOT EXISTS(SELECT FROM identity_attempts WHERE act_id=ref AND result LIKE 'delivery_%')
   FOR SHARE OF u,root;
 RETURN address;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.lock_invitation_delivery(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.lock_invitation_delivery(uuid) TO gestoque_identity_backend;

CREATE FUNCTION gestoque_stock.identity_delivery_result(ref uuid,ok boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
BEGIN
 INSERT INTO identity_attempts(actor_id,reference_id,act_id,result)
 SELECT actor_id,ref,ref,CASE WHEN ok THEN 'delivery_confirmed' ELSE 'delivery_unconfirmed' END
 FROM identity_acts WHERE id=ref AND action IN ('M1-020','M1-022','M1-023')
 AND EXISTS(SELECT FROM identity_attempts WHERE act_id=ref AND result='success');
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.identity_scope(),gestoque_stock.begin_identity_action(uuid,uuid),
 gestoque_stock.finish_identity_action(boolean),gestoque_stock.identity_delivery_result(uuid,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.identity_scope(),gestoque_stock.begin_identity_action(uuid,uuid),
 gestoque_stock.finish_identity_action(boolean),gestoque_stock.identity_delivery_result(uuid,boolean)
 TO gestoque_identity_backend;


CREATE FUNCTION gestoque_stock.identity_authorizer() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
 SELECT coalesce((SELECT actor_id FROM identity_acts WHERE id=(identity_scope()).activation_id),(identity_scope()).actor_id)
$$;
CREATE FUNCTION gestoque_stock.scoped_identity_record() RETURNS SETOF gestoque_stock.institutional_identities
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE a identity_acts:=identity_scope();
BEGIN
 IF a.action='M1-002' THEN
 RETURN QUERY SELECT * FROM register_institutional_identity(a.actor_id,a.tenant_id,a.subject_id);
 ELSIF a.action='M1-001' THEN
 RETURN QUERY SELECT * FROM consult_institutional_identity(a.actor_id,a.tenant_id,a.subject_id);
 END IF;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.identity_authorizer(),gestoque_stock.scoped_identity_record() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.identity_authorizer(),gestoque_stock.scoped_identity_record() TO gestoque_identity_backend;

GRANT SELECT ON institutional_identities,tenant_memberships,membership_profiles,operation_grants,
 institutional_invitation_events,invited_membership_events,invited_activation_events,identity_lifecycle_events TO gestoque_identity_backend;
GRANT INSERT ON institutional_invitation_events,invited_membership_events,invited_activation_events,identity_lifecycle_events TO gestoque_identity_backend;
GRANT INSERT(identity_id,tenant_id,status,granted_by_identity_id,valid_from,valid_until),
 UPDATE(status,identity_measure,sessions_invalidated_at,updated_at) ON tenant_memberships TO gestoque_identity_backend;
GRANT UPDATE(revoked_at) ON membership_profiles,operation_grants TO gestoque_identity_backend;

CREATE POLICY identity_record_read ON institutional_identities FOR SELECT TO gestoque_identity_backend
 USING(identity_id=(identity_scope()).subject_id AND (origin_tenant_id=(identity_scope()).tenant_id
 OR (identity_scope()).action IN ('suspend','inactivate','reactivate')));
CREATE POLICY identity_link_read ON tenant_memberships FOR SELECT TO gestoque_identity_backend
 USING(tenant_id=(identity_scope()).tenant_id AND identity_id IN ((identity_scope()).subject_id,identity_authorizer()));
CREATE POLICY identity_link_lock ON tenant_memberships FOR UPDATE TO gestoque_identity_backend
 USING(tenant_id=(identity_scope()).tenant_id AND identity_id IN ((identity_scope()).subject_id,identity_authorizer()))
 WITH CHECK(id=(identity_scope()).membership_id AND identity_id=(identity_scope()).subject_id AND status='inactive'
 AND sessions_invalidated_at IS NOT NULL AND identity_measure=CASE (identity_scope()).action
 WHEN 'suspend' THEN 'suspended' WHEN 'inactivate' THEN 'inactivated' WHEN 'reactivate' THEN 'revalidation_required' END);
CREATE POLICY identity_link_create ON tenant_memberships FOR INSERT TO gestoque_identity_backend
 WITH CHECK((identity_scope()).action='M1-008' AND tenant_id=(identity_scope()).tenant_id AND identity_id=(identity_scope()).subject_id
 AND granted_by_identity_id=(identity_scope()).actor_id AND status='inactive'
 AND valid_from IS NOT DISTINCT FROM (identity_scope()).link_from
 AND valid_until IS NOT DISTINCT FROM (identity_scope()).link_until);
CREATE POLICY identity_profile_read ON membership_profiles FOR SELECT TO gestoque_identity_backend
 USING(membership_id IN (SELECT id FROM tenant_memberships));
CREATE POLICY identity_profile_lock ON membership_profiles FOR UPDATE TO gestoque_identity_backend
 USING(membership_id IN (SELECT id FROM tenant_memberships))
 WITH CHECK(membership_id=(identity_scope()).membership_id AND revoked_at IS NOT NULL);
CREATE POLICY identity_grant_read ON operation_grants FOR SELECT TO gestoque_identity_backend
 USING(membership_profile_id IN (SELECT id FROM membership_profiles));
CREATE POLICY identity_grant_lock ON operation_grants FOR UPDATE TO gestoque_identity_backend
 USING(membership_profile_id IN (SELECT id FROM membership_profiles)) WITH CHECK(false);

CREATE POLICY identity_invitation_read ON institutional_invitation_events FOR SELECT TO gestoque_identity_backend
 USING(tenant_id=(identity_scope()).tenant_id AND recipient_id=(identity_scope()).subject_id AND invitation_id=(identity_scope()).invitation_id);
CREATE POLICY identity_invitation_append ON institutional_invitation_events FOR INSERT TO gestoque_identity_backend
 WITH CHECK(operation=(identity_scope()).action AND actor_id=(identity_scope()).actor_id AND tenant_id=(identity_scope()).tenant_id
 AND recipient_id=(identity_scope()).subject_id AND invitation_id=(identity_scope()).invitation_id
 AND intent_id=(identity_scope()).intent_id AND (result='denied' OR proof_id=(identity_scope()).id));
CREATE POLICY identity_association_read ON invited_membership_events FOR SELECT TO gestoque_identity_backend
 USING(tenant_id=(identity_scope()).tenant_id AND subject_id=(identity_scope()).subject_id AND invitation_id=(identity_scope()).invitation_id);
CREATE POLICY identity_association_append ON invited_membership_events FOR INSERT TO gestoque_identity_backend
 WITH CHECK(operation=(identity_scope()).action AND actor_id=(identity_scope()).actor_id AND tenant_id=(identity_scope()).tenant_id
 AND subject_id=(identity_scope()).subject_id AND invitation_id=(identity_scope()).invitation_id
 AND intent_id=(identity_scope()).intent_id AND (result='denied' OR proof_id=(identity_scope()).id));
CREATE POLICY identity_activation_read ON invited_activation_events FOR SELECT TO gestoque_identity_backend
 USING(tenant_id=(identity_scope()).tenant_id AND subject_id=(identity_scope()).subject_id);
CREATE POLICY identity_activation_append ON invited_activation_events FOR INSERT TO gestoque_identity_backend
 WITH CHECK(operation=(identity_scope()).action AND actor_id=(identity_scope()).actor_id AND tenant_id=(identity_scope()).tenant_id
 AND subject_id=(identity_scope()).subject_id AND invitation_id=(identity_scope()).invitation_id AND intent_id=(identity_scope()).intent_id
 AND (result='denied' OR (requirements_id=(identity_scope()).requirements_id AND
 (operation='onboarding' OR decision_id=coalesce((identity_scope()).activation_id,(identity_scope()).id)))));
CREATE POLICY identity_lifecycle_read ON identity_lifecycle_events FOR SELECT TO gestoque_identity_backend
 USING(membership_id=(identity_scope()).membership_id);
CREATE POLICY identity_lifecycle_append ON identity_lifecycle_events FOR INSERT TO gestoque_identity_backend
 WITH CHECK(action=(identity_scope()).action AND actor_id=(identity_scope()).actor_id AND tenant_id=(identity_scope()).tenant_id
 AND subject_id=(identity_scope()).subject_id AND (result='denied' OR (membership_id=(identity_scope()).membership_id AND proof_id=(identity_scope()).id)));


-- Preserve the dedicated writer's existing EXECUTE grant and the row lock.
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(p_identity uuid, p_tenant text)
RETURNS SETOF gestoque_stock.tenant_memberships
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
  membership gestoque_stock.tenant_memberships;
  recorded_membership uuid;
  evidence_until timestamptz := 'infinity';
BEGIN
  -- Serialize with first-access checks before locking the membership.
  PERFORM pg_advisory_xact_lock_shared(hashtextextended('invitation:'||a.invitation_id::text,0))
    FROM gestoque_stock.invited_activation_events a
   WHERE a.tenant_id=p_tenant AND a.subject_id=p_identity
     AND a.operation='M1-004' AND a.result='success';
  SELECT m.* INTO membership
  FROM gestoque_stock.tenant_memberships m
  WHERE m.identity_id = p_identity
    AND m.tenant_id = p_tenant
    AND m.status = 'active'
    AND (m.valid_from IS NULL OR m.valid_from <= now())
    AND (m.valid_until IS NULL OR m.valid_until >= now())
  FOR SHARE OF m;

  -- Existing independent links retain their context contract. For an
  -- institutional origin require the exact verified first-access chain.
  -- A context never confers operation authority.
  IF membership.id IS NOT NULL AND EXISTS (
    SELECT FROM gestoque_stock.institutional_identities i
    WHERE i.identity_id=p_identity AND i.origin_tenant_id=p_tenant
  ) THEN
    BEGIN
    SELECT least(f.valid_until,a.valid_until,o.valid_until,g.valid_until,admin.valid_until)
    INTO evidence_until
    FROM gestoque_stock.invited_membership_events e
    JOIN gestoque_stock.invited_activation_events a ON a.association_id=e.id
      AND a.operation='M1-004' AND a.result='success'
    JOIN gestoque_stock.invited_activation_events o ON o.association_id=e.id
      AND o.operation='onboarding' AND o.result='success' AND o.requirements_id=a.requirements_id
    JOIN gestoque_stock.invited_activation_events f ON f.association_id=e.id
      AND f.operation='first_access_check' AND f.result='success' AND f.actor_id=p_identity
      AND f.requirements_id=a.requirements_id AND f.decision_id=a.decision_id AND f.grant_id=a.grant_id
    JOIN gestoque_stock.operation_grants g ON g.id=a.grant_id
    JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
    JOIN gestoque_stock.tenant_memberships admin ON admin.id=p.membership_id
    WHERE e.membership_id=membership.id AND e.operation='M1-008' AND e.result='success'
      AND e.actor_id=membership.granted_by_identity_id
      AND e.valid_from IS NOT DISTINCT FROM membership.valid_from
      AND e.valid_until IS NOT DISTINCT FROM membership.valid_until
      AND admin.identity_id=a.actor_id AND admin.tenant_id=p_tenant AND admin.status='active'
      AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
      AND g.operation_code='PER-030' AND g.organizational_scope='E3' AND g.data_scope='S2'
      AND g.revoked_at IS NULL AND greatest(g.valid_from,p.created_at,admin.valid_from)<=clock_timestamp()
      AND NOT EXISTS (SELECT FROM gestoque_stock.invited_activation_events d
        WHERE d.actor_id=p_identity AND d.tenant_id=p_tenant AND d.subject_id=p_identity
        AND d.invitation_id=e.invitation_id AND d.intent_id=e.intent_id
        AND d.operation='first_access_check' AND d.result='denied' AND d.occurred_at>=f.occurred_at)
      AND (NOT EXISTS (SELECT FROM gestoque_stock.identity_acts d WHERE d.id=a.decision_id)
        OR EXISTS (SELECT FROM gestoque_stock.identity_acts d
          JOIN gestoque_stock.onboarding_attestations proof ON proof.id=d.requirements_id
          JOIN gestoque_stock.onboarding_manifests manifest ON manifest.tenant_id=proof.tenant_id AND manifest.revision=proof.revision
          JOIN gestoque_stock.identity_acts association ON association.id=e.proof_id
          JOIN gestoque_stock.identity_attempts verified ON verified.access_event=f.id
          JOIN gestoque_stock.identity_acts access_act ON access_act.id=verified.act_id
          JOIN gestoque_stock.institutional_invitation_events original ON original.issued_id=e.invitation_id
          JOIN gestoque_stock.identity_acts root ON root.id=original.proof_id
          WHERE d.id=a.decision_id AND d.revoked_at IS NULL AND proof.revoked_at IS NULL
            AND manifest.revoked_at IS NULL AND association.revoked_at IS NULL AND root.revoked_at IS NULL
            AND access_act.revoked_at IS NULL
          FOR SHARE OF d,proof,manifest,association,root,access_act NOWAIT))
    ORDER BY f.occurred_at DESC LIMIT 1 FOR SHARE OF admin,p,g NOWAIT;
    EXCEPTION WHEN lock_not_available THEN
      -- A lifecycle writer may hold the administrator before the subject.
      -- Deny and audit rather than reversing that lock order.
      evidence_until := NULL;
    END;
  END IF;

  -- INSERT acquires its target relation lock before evaluating the source.
  -- Use one instant for eligibility and the immutable event timestamp.
  WITH decision AS MATERIALIZED (SELECT clock_timestamp() AS checked_at)
  INSERT INTO gestoque_stock.audit_events
    (occurred_at, actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  SELECT checked_at, p_identity, p_tenant, 'tenant_membership', eligible_id,
         'establish_tenant_context', CASE WHEN eligible_id IS NULL THEN 'denied' ELSE 'succeeded' END
  FROM (
    SELECT checked_at,
           CASE WHEN (membership.valid_from IS NULL OR membership.valid_from <= checked_at)
                 AND (membership.valid_until IS NULL OR membership.valid_until >= checked_at)
                AND checked_at < evidence_until THEN membership.id END AS eligible_id
    FROM decision
  ) eligibility
  RETURNING entity_id INTO recorded_membership;

  IF recorded_membership IS NOT NULL THEN
    RETURN NEXT membership;
  END IF;
END;
$$;

COMMIT;
