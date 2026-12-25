BEGIN;
CREATE TABLE gestoque_stock.credential_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 identity_id uuid REFERENCES gestoque_stock.institutional_identities(identity_id),
 operation text NOT NULL CHECK(operation IN ('M1-026','M1-027','M1-028','logout_global','logout_others','logout_local','refresh')),
 outcome text NOT NULL CHECK(outcome IN ('reserved','denied','confirmed','unconfirmed')),
 occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 parent_id uuid,
 UNIQUE(id,identity_id),
 FOREIGN KEY(parent_id,identity_id) REFERENCES gestoque_stock.credential_events(id,identity_id),
 CHECK(identity_id IS NOT NULL OR (outcome='denied' AND parent_id IS NULL))
);
CREATE UNIQUE INDEX one_credential_result ON gestoque_stock.credential_events(parent_id,operation)
 WHERE parent_id IS NOT NULL AND outcome IN ('confirmed','unconfirmed');
CREATE UNIQUE INDEX one_recovery_claim ON gestoque_stock.credential_events(parent_id)
 WHERE operation='M1-027' AND outcome='reserved';
CREATE INDEX credential_window ON gestoque_stock.credential_events(identity_id,occurred_at DESC)
 WHERE operation='M1-026' AND outcome='reserved';
ALTER TABLE gestoque_stock.credential_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.credential_events FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
CREATE TRIGGER credential_history_immutable BEFORE UPDATE OR DELETE OR TRUNCATE
 ON gestoque_stock.credential_events FOR EACH STATEMENT
 EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();
COMMIT;
