BEGIN;
DO $$
BEGIN
 IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname='gestoque_credentials') THEN
   CREATE ROLE gestoque_credentials NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
 END IF;
END;
$$;
GRANT USAGE ON SCHEMA gestoque_stock TO gestoque_credentials;

-- Resolve only the verified address supplied for a registered identity.
-- Auth is managed by Supabase and need not exist at migration time.
CREATE FUNCTION gestoque_stock.credential_recipient(text)
RETURNS TABLE("identityId" uuid,email text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 RETURN QUERY SELECT u.id,u.email::text FROM auth.users u
 JOIN gestoque_stock.institutional_identities i ON i.identity_id=u.id
 WHERE lower(u.email)=lower($1) AND u.email_confirmed_at IS NOT NULL
 AND u.deleted_at IS NULL AND u.is_anonymous=false LIMIT 2;
END;
$$;

CREATE FUNCTION gestoque_stock.pending_recovery(uuid) RETURNS uuid
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path=pg_catalog AS $$
 WITH latest AS (
 SELECT id FROM gestoque_stock.credential_events
 WHERE identity_id=$1 AND operation='M1-026' AND outcome='reserved'
 AND occurred_at>clock_timestamp()-interval '30 minutes'
 ORDER BY occurred_at DESC LIMIT 1)
 SELECT id FROM latest WHERE EXISTS (SELECT FROM gestoque_stock.credential_events a
 WHERE a.parent_id=latest.id AND a.outcome='confirmed' AND a.operation='M1-026')
 AND NOT EXISTS (SELECT FROM gestoque_stock.credential_events u
 WHERE u.parent_id=latest.id AND u.operation='M1-027' AND u.outcome='reserved')
$$;

CREATE FUNCTION gestoque_stock.reserve_credential(uuid,text,uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE at_time timestamptz; ticket uuid;
BEGIN
 IF current_setting('transaction_isolation')<>'read committed' OR $2 NOT IN ('M1-026','M1-027','M1-028')
 OR NOT EXISTS(SELECT FROM gestoque_stock.institutional_identities WHERE identity_id=$1)
 THEN RETURN NULL; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('credentials:'||$1,0));
 at_time:=clock_timestamp();
 IF $2='M1-027' THEN
   IF $3 IS NULL OR $3 IS DISTINCT FROM gestoque_stock.pending_recovery($1) THEN RETURN NULL; END IF;
 ELSIF $3 IS NOT NULL OR ($2='M1-026' AND EXISTS (
   SELECT FROM gestoque_stock.credential_events WHERE identity_id=$1 AND operation='M1-026'
   AND outcome='reserved' AND occurred_at>at_time-interval '1 hour'
   HAVING count(*)>=3 OR max(occurred_at)>at_time-interval '5 minutes'
 )) THEN RETURN NULL; END IF;
 INSERT INTO gestoque_stock.credential_events(identity_id,operation,outcome,occurred_at,parent_id)
 VALUES ($1,$2,'reserved',at_time,$3) ON CONFLICT DO NOTHING RETURNING id INTO ticket;
 RETURN ticket;
END;
$$;

CREATE FUNCTION gestoque_stock.audit_credential(uuid,text,text,uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE event_id uuid;
BEGIN
 IF ($3='reserved' AND $2 IN ('M1-026','M1-027','M1-028'))
 OR ($3 IN ('confirmed','unconfirmed') AND NOT EXISTS (
 SELECT FROM gestoque_stock.credential_events p WHERE p.id=$4 AND p.identity_id=$1 AND p.outcome='reserved'
 AND (p.operation=$2 OR (p.operation IN ('M1-027','M1-028') AND $2 IN ('refresh','logout_local','logout_global','logout_others')))))
 THEN RAISE EXCEPTION 'Invalid credential event'; END IF;
 INSERT INTO gestoque_stock.credential_events(identity_id,operation,outcome,parent_id)
 VALUES ($1,$2,$3,$4) RETURNING id INTO event_id;
 RETURN event_id;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.credential_recipient(text),gestoque_stock.pending_recovery(uuid),
 gestoque_stock.reserve_credential(uuid,text,uuid),gestoque_stock.audit_credential(uuid,text,text,uuid)
 FROM PUBLIC,anon,authenticated,gestoque_app,gestoque_audit_writer;
GRANT EXECUTE ON FUNCTION gestoque_stock.credential_recipient(text),gestoque_stock.pending_recovery(uuid),
 gestoque_stock.reserve_credential(uuid,text,uuid),gestoque_stock.audit_credential(uuid,text,text,uuid)
 TO gestoque_credentials;
COMMIT;
