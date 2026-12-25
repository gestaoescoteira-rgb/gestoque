BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Only a positive recipient response can support a separate M1-008 decision.
ALTER TABLE institutional_invitation_events
 ADD UNIQUE (accepted_id, tenant_id, recipient_id, intent_id);

CREATE TABLE gestoque_stock.invited_membership_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 actor_id uuid NOT NULL,
 tenant_id text NOT NULL CHECK (btrim(tenant_id)<>''),
 subject_id uuid NOT NULL,
 invitation_id uuid NOT NULL,
 intent_id uuid NOT NULL,
 operation text NOT NULL CHECK (operation IN ('M1-008','onboarding_check')),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 membership_id uuid,
 proof_id uuid,
 grant_id uuid REFERENCES operation_grants(id),
 valid_from timestamptz,
 valid_until timestamptz,
 result text NOT NULL CHECK(result IN ('success','denied')),
 access_granted boolean GENERATED ALWAYS AS (false) STORED,
 accepted_id uuid GENERATED ALWAYS AS (CASE WHEN result='success' THEN invitation_id END) STORED,
 FOREIGN KEY (accepted_id, tenant_id, subject_id, intent_id)
   REFERENCES institutional_invitation_events(accepted_id, tenant_id, recipient_id, intent_id),
 FOREIGN KEY (tenant_id,membership_id,subject_id)
   REFERENCES tenant_memberships(tenant_id,id,identity_id),
 CHECK ((result='denied' AND membership_id IS NULL AND proof_id IS NULL AND grant_id IS NULL
        AND valid_from IS NULL AND valid_until IS NULL) OR
        (result='success' AND membership_id IS NOT NULL AND
        ((operation='M1-008' AND actor_id<>subject_id AND proof_id IS NOT NULL AND grant_id IS NOT NULL)
         OR (operation='onboarding_check' AND actor_id=subject_id AND proof_id IS NULL AND grant_id IS NULL))))
);
CREATE UNIQUE INDEX invited_membership_once ON invited_membership_events(invitation_id)
 WHERE operation='M1-008' AND result='success';
CREATE UNIQUE INDEX invited_membership_proof_once ON invited_membership_events(proof_id)
 WHERE proof_id IS NOT NULL;
ALTER TABLE invited_membership_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON invited_membership_events FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
CREATE TRIGGER invited_membership_immutable BEFORE UPDATE OR DELETE OR TRUNCATE
 ON invited_membership_events FOR EACH STATEMENT
 EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();
COMMIT;
