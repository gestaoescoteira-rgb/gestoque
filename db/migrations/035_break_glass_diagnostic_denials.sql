BEGIN;

-- DEL-07: a refused probe is not a denial/closure of the underlying incident.
-- Link to the immutable request audit without altering its lifecycle.
CREATE TABLE gestoque_stock.break_glass_diagnostic_denials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  actor_id uuid NOT NULL,
  request_audit_id uuid REFERENCES gestoque_stock.audit_events,
  reason text NOT NULL CHECK (reason IN (
    'MISMATCH','ORDINARY_SUFFICIENT','NEED_UNVERIFIED','SIMULATED_CUSTODY',
    'NO_RELEASE','INVALID_AUTHORITY','NO_OPERATIONAL_CUSTODY')),
  access_granted boolean GENERATED ALWAYS AS (false) STORED
);
ALTER TABLE gestoque_stock.break_glass_diagnostic_denials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.break_glass_diagnostic_denials
  FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
CREATE TRIGGER immutable_diagnostic_denial BEFORE UPDATE OR DELETE OR TRUNCATE
  ON gestoque_stock.break_glass_diagnostic_denials FOR EACH STATEMENT
  EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change();

COMMIT;
