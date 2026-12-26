BEGIN;
-- Authentication can precede registration. Do not store the submitted email,
-- bearer, password, or any challenge material.
CREATE TABLE gestoque_stock.session_login_events(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 actor_id uuid,
 operation text NOT NULL DEFAULT 'login' CHECK(operation IN ('login','logout_local','logout_others','logout_global','refresh')),
 result text NOT NULL CHECK(result IN ('confirmed','denied','reserved','unconfirmed')),
 parent_id uuid UNIQUE REFERENCES gestoque_stock.session_login_events(id),
 CHECK((result='denied')=(actor_id IS NULL))
);
ALTER TABLE gestoque_stock.session_login_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.session_login_events FROM PUBLIC,anon,authenticated,gestoque_app,gestoque_credentials;
CREATE TRIGGER login_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.session_login_events
 FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();
CREATE FUNCTION gestoque_stock.audit_session_login(uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
 INSERT INTO gestoque_stock.session_login_events(actor_id,result)
 VALUES ($1,CASE WHEN $1 IS NULL THEN 'denied' ELSE 'confirmed' END)
$$;
REVOKE ALL ON FUNCTION gestoque_stock.audit_session_login(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.audit_session_login(uuid) TO gestoque_credentials;

-- Session termination must also work for authenticated legacy identities
-- that do not have an institutional identity foreign key yet.
ALTER FUNCTION gestoque_stock.audit_credential(uuid,text,text,uuid) RENAME TO audit_registered_credential;
REVOKE ALL ON FUNCTION gestoque_stock.audit_registered_credential(uuid,text,text,uuid) FROM gestoque_credentials;
CREATE FUNCTION gestoque_stock.audit_credential(uuid,text,text,uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE ref uuid;
BEGIN
 IF $2 IN ('refresh','logout_local','logout_others','logout_global') AND $1 IS NOT NULL
 AND (($3='reserved' AND $4 IS NULL AND NOT EXISTS(SELECT FROM institutional_identities WHERE identity_id=$1))
   OR ($3 IN ('confirmed','unconfirmed') AND EXISTS(
       SELECT FROM session_login_events WHERE id=$4 AND actor_id=$1 AND operation=$2 AND result='reserved'))) THEN
   INSERT INTO session_login_events(actor_id,operation,result,parent_id)
   VALUES ($1,$2,$3,$4) RETURNING id INTO ref;
   RETURN ref;
 END IF;
 RETURN audit_registered_credential($1,$2,$3,$4);
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.audit_credential(uuid,text,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gestoque_stock.audit_credential(uuid,text,text,uuid) TO gestoque_credentials;
COMMIT;
