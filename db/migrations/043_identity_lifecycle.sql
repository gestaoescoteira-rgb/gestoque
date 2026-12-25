BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- The existing context, profile and operation checks all require an active
-- membership. Reactivation alone cannot make old sessions usable again.
ALTER TABLE tenant_memberships
 ADD COLUMN identity_measure text CHECK (identity_measure IN ('suspended','inactivated','revalidation_required')),
 ADD COLUMN sessions_invalidated_at timestamptz,
 ADD CONSTRAINT lifecycle_isolation CHECK (
   (identity_measure IS NULL AND sessions_invalidated_at IS NULL) OR
   (identity_measure IS NOT NULL AND sessions_invalidated_at IS NOT NULL AND status='inactive'));

CREATE TABLE gestoque_stock.identity_lifecycle_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 tenant_id text NOT NULL CHECK (btrim(tenant_id)<>''),
 subject_id uuid NOT NULL,
 actor_id uuid NOT NULL,
 action text NOT NULL CHECK(action IN ('suspend','inactivate','reactivate')),
 result text NOT NULL CHECK(result IN ('success','denied')),
 reason text NOT NULL CHECK(btrim(reason)<>''),
 membership_id uuid,
 previous_id uuid UNIQUE,
 proof_id uuid UNIQUE,
 grant_id uuid REFERENCES operation_grants(id),
 access_granted boolean GENERATED ALWAYS AS (false) STORED,
 UNIQUE(tenant_id,membership_id,subject_id,id),
 FOREIGN KEY (tenant_id,membership_id,subject_id) REFERENCES tenant_memberships(tenant_id,id,identity_id),
 FOREIGN KEY (tenant_id,membership_id,subject_id,previous_id)
   REFERENCES identity_lifecycle_events(tenant_id,membership_id,subject_id,id),
 CHECK ((result='denied' AND membership_id IS NULL AND proof_id IS NULL AND grant_id IS NULL AND previous_id IS NULL)
 OR (result='success' AND actor_id<>subject_id AND membership_id IS NOT NULL AND proof_id IS NOT NULL
     AND grant_id IS NOT NULL AND (action<>'reactivate' OR previous_id IS NOT NULL)))
);
CREATE UNIQUE INDEX lifecycle_initial ON identity_lifecycle_events(membership_id)
 WHERE previous_id IS NULL AND result='success';
ALTER TABLE identity_lifecycle_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON identity_lifecycle_events FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
CREATE TRIGGER lifecycle_history_immutable BEFORE UPDATE OR DELETE OR TRUNCATE
 ON identity_lifecycle_events FOR EACH STATEMENT
 EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();
COMMIT;
