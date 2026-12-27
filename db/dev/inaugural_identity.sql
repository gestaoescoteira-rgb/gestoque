-- Passo 48.4. Standalone DEV package after 058, never a general migration.
-- No login, appointment, project marker, evidence or EXECUTE grant is seeded.
BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- A separate project administrator attests the DEV target outside this
-- installer. Only its owner can stamp the private schema. Logical restores
-- must not inherit a usable attestation by copying the schema name alone.
CREATE FUNCTION gestoque_stock.inaugural_dev_bound() RETURNS boolean
LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
  SELECT EXISTS (
    SELECT FROM pg_catalog.pg_database d
    JOIN pg_catalog.pg_namespace n ON n.nspname='gestoque_dev_emrvuqswyutubfridwwz'
    JOIN pg_catalog.pg_roles owner_role ON owner_role.oid=n.nspowner
    WHERE d.datname=current_database() AND NOT pg_is_in_recovery()
      AND owner_role.rolname=current_user
      AND ((d.datname='postgres' AND owner_role.rolname='postgres' AND NOT owner_role.rolsuper)
        OR (d.datname='gestoque_484_ci' AND owner_role.rolname='ci_user'))
      AND obj_description(n.oid,'pg_namespace') =
          format('gestoque:48.4:emrvuqswyutubfridwwz:%s:%s',d.oid,n.oid)
      AND NOT EXISTS (
        SELECT FROM aclexplode(coalesce(n.nspacl,acldefault('n',n.nspowner))) acl
        WHERE acl.grantee<>n.nspowner
      )
      AND (d.datname='gestoque_484_ci' OR (
        SELECT count(*) FROM (VALUES
          ('gestoque_audit_login','gestoque_audit_writer'),
          ('gestoque_credentials_login','gestoque_credentials'),
          ('gestoque_identity_backend_login','gestoque_identity_backend')
        ) expected(login_name,group_name)
        JOIN pg_roles l ON l.rolname=expected.login_name
        JOIN pg_roles g ON g.rolname=expected.group_name
        WHERE l.rolcanlogin AND NOT l.rolsuper AND NOT l.rolbypassrls
          AND pg_has_role(l.oid,g.oid,'MEMBER')
      )=3)
  ) AND EXISTS (SELECT FROM gestoque_stock.tenant_memberships
                WHERE tenant_id='gestoque-dev-audit-hml-001')
$$;
REVOKE ALL ON FUNCTION inaugural_dev_bound() FROM PUBLIC;
DO $$ BEGIN
  IF NOT inaugural_dev_bound() THEN RAISE EXCEPTION 'Unbound DEV database'; END IF;
END $$;

-- Owner-only index of independently checked, individual instruments. The
-- source, proof of competence and attribution of each separate login are
-- verified outside the Worker. Roles are pinned by OID as well as name.
CREATE TABLE gestoque_stock.inaugural_instruments (
  basis uuid PRIMARY KEY,
  evidence_id uuid UNIQUE NOT NULL,
  tenant_id text NOT NULL CHECK (tenant_id='gestoque-dev-audit-hml-001'),
  subject_id uuid NOT NULL,
  verifier_id uuid NOT NULL,
  verifier_login regrole NOT NULL,
  verifier_name name NOT NULL,
  revoker_id uuid NOT NULL,
  revoker_login regrole NOT NULL,
  revoker_name name NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz NOT NULL,
  CHECK (isfinite(valid_from) AND isfinite(valid_until) AND valid_from<valid_until),
  CHECK (subject_id<>verifier_id AND subject_id<>revoker_id),
  CHECK ((verifier_login=revoker_login)=(verifier_id=revoker_id)),
  CHECK ((verifier_name=revoker_name)=(verifier_id=revoker_id)),
  CHECK ('00000000-0000-0000-0000-000000000000'::uuid NOT IN
    (basis,evidence_id,subject_id,verifier_id,revoker_id))
);
CREATE TABLE gestoque_stock.inaugural_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  basis uuid NOT NULL REFERENCES inaugural_instruments(basis),
  principal name NOT NULL DEFAULT session_user,
  event text NOT NULL CHECK(event IN ('registered','revoked','denied')),
  registration uuid UNIQUE REFERENCES institutional_identity_events(id),
  revocation_basis uuid UNIQUE,
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK ((event='registered')=(registration IS NOT NULL)),
  CHECK ((event='revoked')=(revocation_basis IS NOT NULL))
);
-- Forever closed after one success, including after revocation.
CREATE UNIQUE INDEX inaugural_once ON inaugural_events ((true)) WHERE event='registered';
CREATE UNIQUE INDEX inaugural_revocation_once ON inaugural_events(basis) WHERE event='revoked';
ALTER TABLE inaugural_instruments ENABLE ROW LEVEL SECURITY;
ALTER TABLE inaugural_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON inaugural_instruments,inaugural_events FROM PUBLIC,anon,authenticated,
  gestoque_app,gestoque_audit_writer,gestoque_credentials,gestoque_identity_backend,
  gestoque_identity_publisher,gestoque_root_context;
CREATE TRIGGER immutable_inaugural_instruments BEFORE UPDATE OR DELETE OR TRUNCATE
  ON inaugural_instruments FOR EACH STATEMENT EXECUTE FUNCTION reject_audit_rewrite();
CREATE TRIGGER immutable_inaugural_events BEFORE UPDATE OR DELETE OR TRUNCATE
  ON inaugural_events FOR EACH STATEMENT EXECUTE FUNCTION reject_audit_rewrite();

-- Only the independently authenticated verifier may consume the instrument.
-- Revocation can also cancel an unused instrument. No caller supplies an actor,
-- subject, profile, tenant, authority or result.
CREATE FUNCTION gestoque_stock.apply_inaugural_identity(ref uuid, withdrawal uuid DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE
  a inaugural_instruments;
  principal pg_roles;
  receipt uuid;
  at_time timestamptz;
BEGIN
  IF NOT inaugural_dev_bound() OR current_setting('transaction_isolation')<>'read committed'
  THEN RAISE EXCEPTION 'Invalid inaugural environment' USING ERRCODE='42501'; END IF;
  SELECT * INTO principal FROM pg_roles WHERE rolname=session_user;
  IF NOT principal.rolcanlogin OR principal.rolsuper OR principal.rolbypassrls
     OR principal.rolcreaterole OR principal.rolcreatedb OR principal.rolreplication
     OR pg_has_role(principal.oid,current_user::regrole,'MEMBER') OR EXISTS (
       SELECT FROM pg_roles r WHERE r.rolname IN ('anon','authenticated','service_role',
         'gestoque_app','gestoque_credentials','gestoque_identity_backend','gestoque_audit_writer',
         'gestoque_identity_publisher','gestoque_root_context')
       AND pg_has_role(principal.oid,r.oid,'MEMBER')
     ) THEN RAISE EXCEPTION 'Independent login required' USING ERRCODE='42501'; END IF;
  -- Serialise different beneficiaries as well as retries of the same act.
  PERFORM pg_advisory_xact_lock(hashtextextended('gestoque:48.4',0));
  SELECT * INTO a FROM inaugural_instruments WHERE basis=ref FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  <<admit>>
  BEGIN
    EXIT admit WHEN principal.rolvaliduntil<=clock_timestamp()
      OR EXISTS (SELECT FROM inaugural_events WHERE basis=ref AND event='revoked');
    IF withdrawal IS NOT NULL THEN
      EXIT admit WHEN principal.oid<>a.revoker_login OR session_user<>a.revoker_name
        OR withdrawal='00000000-0000-0000-0000-000000000000' OR withdrawal=ref;
      INSERT INTO inaugural_events(basis,event,revocation_basis) VALUES(ref,'revoked',withdrawal);
      RETURN true;
    END IF;
    EXIT admit WHEN principal.oid<>a.verifier_login OR session_user<>a.verifier_name
      OR EXISTS (SELECT FROM inaugural_events WHERE event='registered');
    -- Exclude ordinary registration, legacy link insertion and an outstanding
    -- Root mandate racing the eligibility check. Only during the first use.
    LOCK TABLE institutional_identities,tenant_memberships,root_mandates,identity_publishers
      IN SHARE ROW EXCLUSIVE MODE;
    EXIT admit WHEN EXISTS (SELECT FROM institutional_identities)
      OR EXISTS (SELECT FROM tenant_memberships WHERE identity_id=a.subject_id)
      OR EXISTS (SELECT FROM root_mandates WHERE subject_id=a.subject_id AND revoked_at IS NULL)
      OR EXISTS (SELECT FROM identity_publishers p WHERE p.revoked_at IS NULL AND
        (p.issuer_id=a.subject_id OR p.principal=a.verifier_name))
      OR NOT EXISTS (SELECT FROM tenant_memberships WHERE tenant_id=a.tenant_id);
    PERFORM 1 FROM auth.users u WHERE u.id=a.subject_id AND u.email_confirmed_at IS NOT NULL
      AND u.deleted_at IS NULL AND u.is_anonymous IS FALSE AND btrim(u.email)<>''
      AND (to_jsonb(u)->>'banned_until' IS NULL OR
           (to_jsonb(u)->>'banned_until')::timestamptz<=clock_timestamp())
      FOR SHARE;
    EXIT admit WHEN NOT FOUND;
    at_time:=clock_timestamp();
    EXIT admit WHEN at_time<a.valid_from OR at_time>=a.valid_until;
    -- 037 records the actual verifier as actor and performs no access grant.
    PERFORM 1 FROM register_institutional_identity(a.verifier_id,a.tenant_id,a.subject_id);
    EXIT admit WHEN NOT FOUND;
    SELECT id INTO STRICT receipt FROM institutional_identity_events
      WHERE target_identity_id=a.subject_id AND actor_identity_id=a.verifier_id
      AND tenant_id=a.tenant_id AND operation='M1-002' AND result='success';
    INSERT INTO inaugural_events(basis,event,registration) VALUES(ref,'registered',receipt);
    -- Recheck the deadline after any wait on the audit trail.
    IF clock_timestamp()>=a.valid_until THEN
      RAISE EXCEPTION 'Instrument expired' USING ERRCODE='GS484';
    END IF;
    RETURN true;
  EXCEPTION WHEN SQLSTATE 'GS484' THEN NULL;
  END;
  INSERT INTO inaugural_events(basis,event) VALUES(ref,'denied');
  RETURN false;
END $$;
REVOKE ALL ON FUNCTION apply_inaugural_identity(uuid,uuid) FROM PUBLIC,anon,authenticated,
  gestoque_app,gestoque_audit_writer,gestoque_credentials,gestoque_identity_backend,
  gestoque_identity_publisher,gestoque_root_context;

-- Only a *consumed* instrument affects subsequent checks. Lock the same
-- evidence row as withdrawal so an already committed revocation wins.
CREATE FUNCTION gestoque_stock.inaugural_valid(subject uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
DECLARE ref uuid;
BEGIN
  SELECT i.basis INTO ref FROM inaugural_instruments i JOIN inaugural_events e USING(basis)
    WHERE i.subject_id=subject AND e.event='registered' FOR SHARE OF i;
  IF NOT FOUND THEN RETURN true; END IF;
  RETURN current_setting('transaction_isolation')='read committed' AND NOT EXISTS
    (SELECT FROM inaugural_events WHERE basis=ref AND event='revoked');
END $$;
REVOKE ALL ON FUNCTION inaugural_valid(uuid) FROM PUBLIC;

-- Retain the existing 045 resolution and rate limits, including address
-- ambiguity. Do not expose the unfiltered function to the credential login.
ALTER FUNCTION credential_recipient(text) RENAME TO credential_recipient_before_484;
REVOKE ALL ON FUNCTION credential_recipient_before_484(text) FROM PUBLIC,gestoque_credentials;
CREATE FUNCTION gestoque_stock.credential_recipient(text)
RETURNS TABLE("identityId" uuid,email text)
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
  WITH recipients AS MATERIALIZED (SELECT * FROM credential_recipient_before_484($1))
  SELECT * FROM recipients WHERE (SELECT count(*) FROM recipients)=1 AND inaugural_valid("identityId")
$$;
REVOKE ALL ON FUNCTION credential_recipient(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION credential_recipient(text) TO gestoque_credentials;

CREATE FUNCTION gestoque_stock.guard_inaugural_use() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
BEGIN
  IF TG_TABLE_NAME='credential_events' THEN
    -- Termination must remain available and auditable after revocation.
    IF NEW.operation IN ('logout_global','logout_local','logout_others') THEN RETURN NEW; END IF;
    IF NOT inaugural_valid(NEW.identity_id) THEN
      -- The refresh caller requires an audit reservation before contacting Auth.
      IF NEW.operation='refresh' THEN
        RAISE EXCEPTION 'Revoked identity' USING ERRCODE='42501';
      END IF;
      RETURN NULL;
    END IF;
  ELSIF TG_TABLE_NAME='identity_attempts' THEN
    IF NOT inaugural_valid(NEW.actor_id) OR NOT inaugural_valid(
      (SELECT subject_id FROM identity_acts WHERE id=NEW.act_id)) THEN
      RAISE EXCEPTION 'Revoked identity' USING ERRCODE='42501';
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION guard_inaugural_use() FROM PUBLIC;
CREATE TRIGGER inaugural_credential BEFORE INSERT ON credential_events
  FOR EACH ROW WHEN (NEW.outcome='reserved') EXECUTE FUNCTION guard_inaugural_use();
CREATE TRIGGER inaugural_decision BEFORE INSERT ON identity_attempts
  FOR EACH ROW WHEN (NEW.result='admitted') EXECUTE FUNCTION guard_inaugural_use();

-- Session gating for subsequent protected context requests (054/058).
ALTER FUNCTION session_after_cutoff(uuid,uuid,timestamptz) RENAME TO session_before_484;
REVOKE ALL ON FUNCTION session_before_484(uuid,uuid,timestamptz) FROM PUBLIC;
CREATE FUNCTION gestoque_stock.session_after_cutoff(who uuid,sid uuid,cutoff timestamptz)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
  SELECT inaugural_valid(who) AND session_before_484(who,sid,cutoff)
$$;
REVOKE ALL ON FUNCTION session_after_cutoff(uuid,uuid,timestamptz) FROM PUBLIC;
COMMIT;
