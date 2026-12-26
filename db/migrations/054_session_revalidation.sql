BEGIN;
-- The Worker validates Supabase Auth before entering PostgreSQL. A wait on
-- a membership or decision may outlast that session, even on a first login.
-- Preserve the existing function ACL. No application role reads auth.sessions.
CREATE OR REPLACE FUNCTION gestoque_stock.session_after_cutoff(who uuid,sid uuid,cutoff timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE started timestamptz; deadline timestamptz; checked timestamptz;
BEGIN
 IF sid IS NULL OR who IS NULL THEN RETURN false; END IF;
 SELECT s.created_at,s.not_after INTO started,deadline FROM auth.sessions s
 WHERE s.id=sid AND s.user_id=who FOR SHARE;
 IF NOT FOUND OR started IS NULL THEN RETURN false; END IF;
 checked:=clock_timestamp();
 RETURN started<=checked AND (cutoff IS NULL OR started>cutoff)
   AND (deadline IS NULL OR checked<deadline);
END;
$$;

CREATE OR REPLACE FUNCTION gestoque_stock.identity_session_current(sid uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE act identity_acts:=identity_scope(); link tenant_memberships;
BEGIN
 IF act.id IS NULL THEN RETURN false; END IF;
 SELECT * INTO link FROM tenant_memberships WHERE identity_id=act.actor_id AND tenant_id=act.tenant_id FOR SHARE;
 IF NOT FOUND AND act.actor_id<>act.subject_id THEN RETURN false; END IF;
 RETURN link.identity_measure IS NULL AND session_after_cutoff(act.actor_id,sid,link.sessions_invalidated_at);
END;
$$;


-- Preserve the two-argument internal context contract only for memberships
-- without a cutoff. Authenticated Worker requests always supply a session.
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(who uuid,tenant text,sid uuid)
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
   IF ((sid IS NOT NULL OR m.sessions_invalidated_at IS NOT NULL)
       AND NOT session_after_cutoff(who,sid,m.sessions_invalidated_at))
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
COMMIT;
