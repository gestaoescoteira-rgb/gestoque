BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- M1-004. Preserve the immutable registration and the independent M1-008 decision.
ALTER TABLE invited_membership_events ADD UNIQUE (id,tenant_id,subject_id,invitation_id,intent_id);
CREATE TABLE gestoque_stock.invited_activation_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 actor_id uuid NOT NULL,
 tenant_id text NOT NULL,
 subject_id uuid NOT NULL,
 invitation_id uuid NOT NULL,
 intent_id uuid NOT NULL,
 operation text NOT NULL CHECK(operation IN ('onboarding','M1-004','first_access_check')),
 result text NOT NULL CHECK(result IN ('success','denied')),
 reason text NOT NULL CHECK(btrim(reason)<>''),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 association_id uuid,
 requirements_id uuid,
 decision_id uuid,
 grant_id uuid REFERENCES operation_grants(id),
 valid_until timestamptz,
 access_granted boolean GENERATED ALWAYS AS (false) STORED,
 FOREIGN KEY (association_id,tenant_id,subject_id,invitation_id,intent_id)
   REFERENCES invited_membership_events(id,tenant_id,subject_id,invitation_id,intent_id),
 CHECK ((result='denied' AND association_id IS NULL AND requirements_id IS NULL
         AND decision_id IS NULL AND grant_id IS NULL AND valid_until IS NULL)
 OR (result='success' AND association_id IS NOT NULL AND requirements_id IS NOT NULL
     AND valid_until IS NOT NULL AND valid_until>occurred_at
     AND (operation='M1-004')=(actor_id<>subject_id)
     AND (operation='onboarding')=(decision_id IS NULL)
     AND (operation='onboarding')=(grant_id IS NULL)))
);
CREATE UNIQUE INDEX activation_once ON invited_activation_events(tenant_id,subject_id,operation)
 WHERE result='success' AND operation='M1-004';
CREATE UNIQUE INDEX activation_decision_once ON invited_activation_events(decision_id)
 WHERE operation='M1-004';
CREATE UNIQUE INDEX onboarding_proof_once ON invited_activation_events(requirements_id)
 WHERE operation='onboarding';
ALTER TABLE invited_activation_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON invited_activation_events FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
CREATE TRIGGER activation_history_immutable BEFORE UPDATE OR DELETE OR TRUNCATE
 ON invited_activation_events FOR EACH STATEMENT
 EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();

-- An invited association must not be switched on by bypassing onboarding.
CREATE FUNCTION gestoque_stock.guard_invited_activation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,gestoque_stock,pg_temp AS $$
BEGIN
 IF EXISTS (SELECT FROM invited_membership_events e WHERE e.membership_id=OLD.id
            AND e.operation='M1-008' AND e.result='success'
            AND (NEW.granted_by_identity_id<>e.actor_id OR NOT EXISTS (
              SELECT FROM invited_activation_events a WHERE a.association_id=e.id
               AND a.operation='M1-004' AND a.result='success' AND a.valid_until>clock_timestamp()))) THEN
   RAISE EXCEPTION 'Invited activation required' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.guard_invited_activation() FROM PUBLIC;
CREATE TRIGGER guard_invited_activation BEFORE UPDATE OF status ON tenant_memberships
 FOR EACH ROW WHEN (OLD.status='inactive' AND NEW.status='active')
 EXECUTE FUNCTION gestoque_stock.guard_invited_activation();
COMMIT;
