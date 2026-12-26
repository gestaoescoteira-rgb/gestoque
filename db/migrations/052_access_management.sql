BEGIN;
SET LOCAL search_path=gestoque_stock,pg_catalog;
-- Separate publisher mandates. None are assigned by this migration.
ALTER TABLE identity_publishers DROP CONSTRAINT identity_publishers_kind_check,
 ADD CHECK(kind IN ('act','manifest','attestation','link','competence','management','approval','entitlement'));

CREATE TABLE access_instruments(
 id uuid PRIMARY KEY REFERENCES identity_publications(evidence_id),
 kind text NOT NULL CHECK(kind IN ('competence','management','approval','entitlement')),
 tenant_id text NOT NULL, action text NOT NULL CHECK(action ~ '^M1-01[2-9]$'),
 actor_id uuid NOT NULL, actor_profile uuid NOT NULL REFERENCES membership_profiles(id),
 organizational_scope text NOT NULL CHECK(organizational_scope='E3'),
 data_scope text NOT NULL CHECK(data_scope='S2'),
 duty text CHECK(duty IN ('execute','approve')),
 competence_id uuid REFERENCES access_instruments(id),
 decision_id uuid REFERENCES access_instruments(id),
 target uuid REFERENCES tenant_memberships(id),
 target_profile uuid REFERENCES membership_profiles(id),
 profile_code text, grant_id uuid REFERENCES operation_grants(id),
 permission text, starts timestamptz NOT NULL, expires timestamptz NOT NULL,
 reason text NOT NULL CHECK(btrim(reason)<>''), revoked_at timestamptz,
 CHECK(isfinite(starts) AND isfinite(expires) AND starts<expires),
 CHECK((kind='competence')=(duty IS NOT NULL)),
 CHECK((kind IN ('management','approval'))=(competence_id IS NOT NULL)),
 CHECK((kind IN ('approval','entitlement'))=(decision_id IS NOT NULL)),
 CHECK((kind='management')=(target IS NOT NULL)),
 CHECK((kind='management' AND action IN ('M1-013','M1-014'))=(profile_code IS NOT NULL)),
 CHECK((kind='management' AND action IN ('M1-014','M1-015','M1-017','M1-018','M1-019'))=(target_profile IS NOT NULL)),
 CHECK((kind='management' AND action IN ('M1-018','M1-019'))=(grant_id IS NOT NULL)),
 CHECK((kind IN ('management','entitlement') AND action IN ('M1-017','M1-018'))=(permission IS NOT NULL)),
 CHECK(permission IN ('PER-030','PER-031')),
 CHECK(kind<>'entitlement' OR permission IS NOT NULL)
);
CREATE UNIQUE INDEX independent_approval ON access_instruments(decision_id,actor_id)
 WHERE kind='approval' AND revoked_at IS NULL;
CREATE UNIQUE INDEX single_entitlement ON access_instruments(decision_id)
 WHERE kind='entitlement' AND revoked_at IS NULL;
CREATE TRIGGER immutable_instrument BEFORE UPDATE ON access_instruments
 FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
CREATE TABLE access_history(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid NOT NULL, reference_id uuid NOT NULL,
 action text NOT NULL, occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 success boolean NOT NULL, profile_id uuid REFERENCES membership_profiles(id),
 grant_id uuid REFERENCES operation_grants(id), proofs uuid[] NOT NULL DEFAULT '{}'
);
CREATE UNIQUE INDEX access_once ON access_history(reference_id) WHERE success;
CREATE TRIGGER immutable_access_history BEFORE UPDATE OR DELETE OR TRUNCATE ON access_history
 FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();
ALTER TABLE access_instruments ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON access_history,access_instruments FROM PUBLIC,anon,authenticated,gestoque_app,gestoque_identity_backend,gestoque_identity_publisher;

CREATE FUNCTION publish_access_instrument(category text, doc jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE pub identity_publishers; r access_instruments; ref uuid:=gen_random_uuid(); t timestamptz;
BEGIN
 SELECT * INTO STRICT pub FROM identity_publishers WHERE principal=session_user
 AND tenant_id=doc->>'tenant_id' AND kind=category AND revoked_at IS NULL FOR SHARE;
 t:=clock_timestamp();
 IF category NOT IN ('competence','management','approval','entitlement')
 OR t<pub.valid_from OR t>=pub.valid_until OR doc ?| ARRAY['issuer_id','revoked_at','id','success']
 THEN RAISE EXCEPTION 'Invalid evidence'; END IF;
 INSERT INTO identity_publications(evidence_id,basis,publisher_basis) VALUES(ref,(doc->>'basis')::uuid,pub.basis);
 IF doc?'revoke' THEN
   SELECT * INTO STRICT r FROM access_instruments WHERE id=(doc->>'revoke')::uuid AND tenant_id=pub.tenant_id
    AND kind=category AND revoked_at IS NULL FOR UPDATE;
   UPDATE access_instruments SET revoked_at=clock_timestamp() WHERE id=r.id;
   IF category='entitlement' THEN
    UPDATE operation_grants SET revoked_at=clock_timestamp() WHERE revoked_at IS NULL
    AND id IN (SELECT grant_id FROM access_history WHERE reference_id=r.decision_id AND success);
   END IF;
   INSERT INTO access_history(actor_id,reference_id,action,success,proofs)
   VALUES(pub.issuer_id,ref,'revoke',true,ARRAY[r.id]);
 ELSE
   r:=jsonb_populate_record(NULL::access_instruments,doc);
   r.id:=ref; r.kind:=category; r.starts:=greatest(r.starts,t);
   IF r.expires IS NULL OR r.expires<=t OR doc->>'organizational_scope' IS DISTINCT FROM 'E3'
    OR doc->>'data_scope' IS DISTINCT FROM 'S2' THEN RAISE EXCEPTION 'Invalid scope or lifetime'; END IF;
   IF category='competence' AND r.actor_id=pub.issuer_id THEN RAISE EXCEPTION 'Self assignment'; END IF;
   IF r.decision_id IS NOT NULL THEN
    PERFORM 1 FROM access_instruments WHERE id=r.decision_id AND kind='management'
     AND action=r.action AND tenant_id=r.tenant_id AND revoked_at IS NULL FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Invalid decision'; END IF;
   END IF;
   INSERT INTO access_instruments SELECT r.*;
 END IF;
 IF clock_timestamp()>=pub.valid_until THEN RAISE EXCEPTION 'Expired issuer'; END IF;
 RETURN ref;
END $$;
REVOKE ALL ON FUNCTION publish_access_instrument(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION publish_access_instrument(text,jsonb) TO gestoque_identity_publisher;

CREATE FUNCTION manage_access(who uuid,sid uuid,op text,ref uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE d access_instruments; a access_instruments; c access_instruments; entitlement access_instruments;
 actor tenant_memberships; recipient tenant_memberships; approver tenant_memberships;
 p membership_profiles; old_grant operation_grants; checked timestamptz; deadline timestamptz;
 proofs uuid[]:='{}'; result jsonb:='[]'; new_profile uuid; new_grant uuid; need_two boolean;
BEGIN
 <<validate>>
 BEGIN
 SELECT * INTO d FROM access_instruments WHERE id=ref AND kind='management' AND actor_id=who
  AND action=op AND revoked_at IS NULL FOR UPDATE;
 EXIT validate WHEN NOT FOUND OR current_setting('transaction_isolation')<>'read committed'
  OR EXISTS(SELECT FROM access_history WHERE reference_id=ref AND success);
 -- Freeze the participant set before taking membership locks in lifecycle order.
 PERFORM id FROM access_instruments WHERE decision_id=d.id ORDER BY id FOR SHARE;
 PERFORM id FROM tenant_memberships WHERE tenant_id=d.tenant_id AND
  (id=d.target OR identity_id=who OR identity_id IN
   (SELECT actor_id FROM access_instruments WHERE decision_id=d.id AND kind='approval'))
  ORDER BY id FOR UPDATE;
 SELECT * INTO recipient FROM tenant_memberships WHERE id=d.target AND tenant_id=d.tenant_id AND status='active';
 EXIT validate WHEN NOT FOUND OR (recipient.identity_id=who AND op NOT IN ('M1-012','M1-016'));
 -- A pending request predating suspension must not become effective again.
 EXIT validate WHEN EXISTS(SELECT FROM identity_publications WHERE evidence_id=d.id
   AND published_at<=recipient.sessions_invalidated_at);
 SELECT m.* INTO actor FROM tenant_memberships m JOIN membership_profiles mp ON mp.membership_id=m.id
  WHERE m.identity_id=who AND m.tenant_id=d.tenant_id AND m.status='active' AND mp.id=d.actor_profile
  AND mp.profile_code='administrador_tenant' AND mp.revoked_at IS NULL AND mp.created_at<=clock_timestamp() FOR SHARE OF mp;
 EXIT validate WHEN NOT FOUND;
 SELECT * INTO c FROM access_instruments WHERE id=d.competence_id AND kind='competence'
  AND duty='execute' AND action=op AND actor_profile=d.actor_profile AND actor_id=who
  AND tenant_id=d.tenant_id AND revoked_at IS NULL FOR SHARE;
 EXIT validate WHEN NOT FOUND;
 deadline:=least(d.expires,c.expires,actor.valid_until,recipient.valid_until);
 proofs:=ARRAY[c.id];
 IF d.target_profile IS NOT NULL THEN
  SELECT * INTO p FROM membership_profiles WHERE id=d.target_profile AND membership_id=d.target
   AND revoked_at IS NULL AND created_at<=clock_timestamp() FOR UPDATE;
  EXIT validate WHEN NOT FOUND OR p.profile_code=d.profile_code;
 END IF;
 need_two:=op IN ('M1-013','M1-014') AND (d.profile_code='administrador_tenant' OR p.profile_code='administrador_tenant');
 IF need_two THEN
  FOR a IN SELECT * FROM access_instruments WHERE decision_id=d.id AND kind='approval'
    AND revoked_at IS NULL AND actor_id NOT IN(who,recipient.identity_id) ORDER BY id LOOP
    SELECT m.* INTO approver FROM tenant_memberships m JOIN membership_profiles mp ON mp.membership_id=m.id
     WHERE m.identity_id=a.actor_id AND m.tenant_id=d.tenant_id AND m.status='active'
     AND mp.id=a.actor_profile AND mp.profile_code='administrador_tenant' AND mp.revoked_at IS NULL
     AND mp.created_at<=a.starts FOR SHARE OF mp;
    CONTINUE WHEN NOT FOUND OR a.starts<greatest(approver.valid_from,d.starts) OR a.starts>clock_timestamp();
    SELECT * INTO c FROM access_instruments WHERE id=a.competence_id AND kind='competence'
     AND duty='approve' AND action=op AND actor_profile=a.actor_profile AND actor_id=a.actor_id
     AND tenant_id=d.tenant_id AND revoked_at IS NULL AND starts<=a.starts FOR SHARE;
    CONTINUE WHEN NOT FOUND OR least(a.expires,c.expires,approver.valid_until)<=clock_timestamp();
    proofs:=proofs||ARRAY[a.id,c.id];
    deadline:=least(deadline,a.expires,c.expires,approver.valid_until);
    EXIT WHEN cardinality(proofs)=5;
  END LOOP;
  EXIT validate WHEN cardinality(proofs)<>5;
 END IF;
 IF d.grant_id IS NOT NULL THEN
  SELECT * INTO old_grant FROM operation_grants WHERE id=d.grant_id AND membership_profile_id=p.id
    AND revoked_at IS NULL AND organizational_scope='E3' AND data_scope='S2'
    AND operation_code IN ('PER-030','PER-031') AND p.profile_code='administrador_tenant' FOR UPDATE;
  EXIT validate WHEN NOT FOUND;
 END IF;
 IF d.permission IS NOT NULL THEN
  -- Never derive an operation grant from a scope decision alone.
  SELECT * INTO entitlement FROM access_instruments WHERE decision_id=d.id AND kind='entitlement'
   AND permission=d.permission AND actor_id=who AND actor_profile=d.actor_profile AND revoked_at IS NULL FOR SHARE;
  EXIT validate WHEN NOT FOUND OR p.profile_code<>'administrador_tenant'
   OR (op='M1-018' AND old_grant.operation_code<>d.permission)
   OR EXISTS(SELECT FROM operation_grants WHERE membership_profile_id=p.id AND operation_code=d.permission
     AND id IS DISTINCT FROM d.grant_id AND revoked_at IS NULL AND (valid_until IS NULL OR valid_until>clock_timestamp()));
  proofs:=array_append(proofs,entitlement.id);
  deadline:=least(deadline,entitlement.expires);
 END IF;
 EXIT validate WHEN NOT session_after_cutoff(who,sid,actor.sessions_invalidated_at);
 checked:=clock_timestamp();
 EXIT validate WHEN checked<greatest(d.starts,actor.valid_from,recipient.valid_from,entitlement.starts,
  old_grant.valid_from,(SELECT starts FROM access_instruments WHERE id=d.competence_id))
  OR checked>=least(deadline,old_grant.valid_until);
 IF op='M1-012' THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'profile',profile_code) ORDER BY id),'[]')
   INTO result FROM membership_profiles WHERE membership_id=d.target AND revoked_at IS NULL AND created_at<=checked;
 ELSIF op='M1-016' THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',g.id,'profile',mp.profile_code,'operation',g.operation_code,
   'organization',g.organizational_scope,'data',g.data_scope,'until',g.valid_until) ORDER BY g.id),'[]')
   INTO result FROM operation_grants g JOIN membership_profiles mp ON mp.id=g.membership_profile_id
   WHERE mp.membership_id=d.target AND mp.revoked_at IS NULL AND mp.created_at<=checked AND g.revoked_at IS NULL
   AND g.valid_from<=checked AND (g.valid_until IS NULL OR g.valid_until>checked);
 ELSE
  IF op IN ('M1-014','M1-015') THEN UPDATE membership_profiles SET revoked_at=checked WHERE id=p.id; END IF;
  IF op IN ('M1-013','M1-014') THEN
   INSERT INTO membership_profiles(membership_id,profile_code,granted_by_identity_id,created_at)
    VALUES(d.target,d.profile_code,who,checked) RETURNING id INTO new_profile;
  END IF;
  IF op IN ('M1-018','M1-019') THEN UPDATE operation_grants SET revoked_at=checked WHERE id=old_grant.id; END IF;
  IF op IN ('M1-017','M1-018') THEN
   INSERT INTO operation_grants(membership_profile_id,operation_code,organizational_scope,data_scope,granted_by_identity_id,valid_from,valid_until)
    VALUES(p.id,d.permission,'E3','S2',who,checked,least(entitlement.expires,recipient.valid_until)) RETURNING id INTO new_grant;
  END IF;
 END IF;
 INSERT INTO access_history(actor_id,reference_id,action,success,profile_id,grant_id,proofs)
 VALUES(who,ref,op,true,new_profile,new_grant,proofs);
 RETURN jsonb_build_object('recorded',true,'accessGranted',false,'assignments',result);
 EXCEPTION WHEN unique_violation OR check_violation THEN NULL;
 END validate;
 INSERT INTO access_history(actor_id,reference_id,action,success) VALUES(who,ref,op,false);
 RETURN jsonb_build_object('recorded',false,'accessGranted',false);
END $$;
REVOKE ALL ON FUNCTION manage_access(uuid,uuid,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION manage_access(uuid,uuid,text,uuid) TO gestoque_identity_backend;
COMMIT;
