BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Technical custody journal. Never project a simulation into an institutional
-- release, an operational account or a permission. Only opaque UUIDs cross
-- the provider boundary; no provider payload or free-form log is stored.
CREATE TABLE gestoque_stock.break_glass_custody (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL,
  version integer NOT NULL,
  custodian_id uuid NOT NULL,
  designation_id uuid NOT NULL REFERENCES break_glass_designation_acts,
  first_audit_id uuid NOT NULL REFERENCES audit_events,
  second_audit_id uuid NOT NULL REFERENCES audit_events,
  started_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  deadline timestamptz NOT NULL CHECK (deadline > started_at AND deadline <= started_at + interval '30 minutes'),
  access_granted boolean GENERATED ALWAYS AS (false) STORED,
  UNIQUE (request_id,version),
  FOREIGN KEY (request_id,version) REFERENCES break_glass_intents
);

CREATE TABLE gestoque_stock.break_glass_custody_steps (
  custody_id uuid NOT NULL REFERENCES break_glass_custody,
  seq integer NOT NULL,
  stage text NOT NULL CHECK (stage IN ('PENDING','PREPARED','SIMULATED_RELEASE',
    'CLOSING','REVOKING','RECONCILIATION_REQUIRED','CLOSED')),
  recorded_at timestamptz NOT NULL,
  PRIMARY KEY (custody_id,seq),
  UNIQUE (custody_id,stage)
);

CREATE FUNCTION gestoque_stock.start_bg_custody()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM break_glass_audit_history f
    JOIN break_glass_audit_history s USING(request_id,version)
    JOIN break_glass_designation_acts d ON d.intent_evidence_id=f.intent_evidence_id
    WHERE f.request_id=NEW.request_id AND f.version=NEW.version
      AND f.audit_id=NEW.first_audit_id AND f.action='first'
      AND s.audit_id=NEW.second_audit_id AND s.action='second'
      AND d.id=NEW.designation_id AND d.actor_id=NEW.custodian_id
      AND d.kind='designation' AND d.capacity='custodian'
  ) THEN RAISE EXCEPTION 'Invalid custody evidence' USING ERRCODE='23514'; END IF;
  INSERT INTO break_glass_custody_steps(custody_id,stage) VALUES(NEW.id,'PENDING');
  RETURN NEW;
END $$;

CREATE FUNCTION gestoque_stock.check_bg_custody_step()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE
  attempt break_glass_custody%ROWTYPE;
  prev break_glass_custody_steps%ROWTYPE;
BEGIN
  SELECT * INTO STRICT attempt FROM break_glass_custody WHERE id=NEW.custody_id FOR UPDATE;
  SELECT * INTO prev FROM break_glass_custody_steps WHERE custody_id=NEW.custody_id ORDER BY seq DESC LIMIT 1;
  NEW.seq := coalesce(prev.seq,0)+1;
  IF NOT coalesce(CASE NEW.stage
    WHEN 'PENDING' THEN prev.seq IS NULL
    WHEN 'PREPARED' THEN prev.stage='PENDING'
    WHEN 'SIMULATED_RELEASE' THEN prev.stage='PREPARED'
    WHEN 'CLOSING' THEN prev.stage='SIMULATED_RELEASE'
    WHEN 'REVOKING' THEN prev.stage IN ('PENDING','PREPARED','SIMULATED_RELEASE','CLOSING')
    WHEN 'RECONCILIATION_REQUIRED' THEN prev.stage='REVOKING'
    WHEN 'CLOSED' THEN prev.stage IN ('CLOSING','REVOKING','RECONCILIATION_REQUIRED')
  END,false) THEN RAISE EXCEPTION 'Invalid custody transition' USING ERRCODE='23514'; END IF;

  IF NEW.stage IN ('PENDING','PREPARED','SIMULATED_RELEASE') AND NOT EXISTS (
    SELECT FROM break_glass_intents i
    CROSS JOIN LATERAL read_break_glass_lifetime(i.request_id,i.version,i.evidence_id) life
    WHERE i.request_id=attempt.request_id AND i.version=attempt.version
      AND life.state='APPROVED' AND attempt.deadline<=coalesce(life.deadline,'infinity')
      AND attempt.deadline>life.checked_at
  ) THEN RAISE EXCEPTION 'Custody no longer eligible' USING ERRCODE='23514'; END IF;
  NEW.recorded_at := clock_timestamp();
  RETURN NEW;
END $$;

CREATE TRIGGER start_custody AFTER INSERT ON gestoque_stock.break_glass_custody
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.start_bg_custody();
CREATE TRIGGER check_step BEFORE INSERT ON gestoque_stock.break_glass_custody_steps
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.check_bg_custody_step();

-- Extend the two immutable audit records with the technical timeline. Keep
-- simulated provider outcomes distinct from actual Break-Glass events.
CREATE VIEW gestoque_stock.break_glass_custody_audit WITH (security_invoker=true) AS
  SELECT c.*, s.seq, s.stage, s.recorded_at, h.correlation_id, h.intent_evidence_id,
         h.executor_id, h.context_kind, h.tenant_id, h.operation_code, h.resource_id, h.scope_code
    FROM break_glass_custody c JOIN break_glass_custody_steps s ON s.custody_id=c.id
    JOIN break_glass_audit_history h ON h.audit_id=c.first_audit_id;

ALTER TABLE gestoque_stock.break_glass_custody ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.break_glass_custody_steps ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER immutable_custody BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.break_glass_custody
  FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change();
CREATE TRIGGER immutable_steps BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.break_glass_custody_steps
  FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change();
REVOKE ALL ON gestoque_stock.break_glass_custody, gestoque_stock.break_glass_custody_steps,
  gestoque_stock.break_glass_custody_audit FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
REVOKE ALL ON FUNCTION gestoque_stock.start_bg_custody(), gestoque_stock.check_bg_custody_step()
  FROM PUBLIC,gestoque_app,gestoque_audit_writer,anon,authenticated;
COMMIT;
