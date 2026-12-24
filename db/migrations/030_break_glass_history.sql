BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Evidence only. No issuer, account, active grant or application entry point.
CREATE TABLE gestoque_stock.break_glass_requests (
  id uuid PRIMARY KEY,
  incident_id uuid NOT NULL,
  requester_id uuid NOT NULL,
  correlation_id uuid NOT NULL UNIQUE,
  context_kind text NOT NULL CHECK (context_kind IN ('platform', 'tenant')),
  tenant_id text,
  CHECK (CASE WHEN context_kind = 'tenant' THEN tenant_id IS NOT NULL AND tenant_id ~ '[^[:space:]]'
              ELSE tenant_id IS NULL END)
);

-- Tenant and requester are inherited exclusively from the immutable request.
CREATE TABLE gestoque_stock.break_glass_intents (
  request_id uuid NOT NULL REFERENCES break_glass_requests,
  version integer NOT NULL CHECK (version > 0),
  evidence_id uuid NOT NULL UNIQUE,
  executor_id uuid NOT NULL,
  justification text NOT NULL CHECK (justification ~ '[^[:space:]]'),
  critical boolean NOT NULL CHECK (critical),
  ordinary_means_insufficient boolean NOT NULL CHECK (ordinary_means_insufficient),
  purpose text NOT NULL CHECK (purpose IN ('diagnosis','containment','recovery')),
  operation_code text NOT NULL CHECK (operation_code ~ '[^[:space:]]'),
  resource_id text NOT NULL CHECK (resource_id ~ '[^[:space:]]'),
  scope_code text NOT NULL CHECK (scope_code IN ('E0','E1','E2','E3','E4')),
  e4_approval_id uuid UNIQUE,
  CHECK ((scope_code = 'E4') = (e4_approval_id IS NOT NULL)),
  PRIMARY KEY (request_id, version)
);

-- Reference snapshots only. No assertion that a designation is valid or current.
CREATE TABLE gestoque_stock.break_glass_designation_refs (
  id uuid PRIMARY KEY,
  actor_id uuid NOT NULL,
  capacity text NOT NULL CHECK (capacity IN
    ('owner','delegate','independent-approver','custodian','executor','security','reviewer')),
  UNIQUE (id, actor_id, capacity)
);

-- One append-only stream across all revisions. Approval, custody, closure and
-- review evidence share a unique namespace. The stream never conveys access.
CREATE TABLE gestoque_stock.break_glass_events (
  request_id uuid NOT NULL,
  version integer NOT NULL,
  seq bigint NOT NULL,
  evidence_id uuid NOT NULL UNIQUE,
  action text NOT NULL CHECK (action IN
    ('request','first','second','release','deny','complete','expire','revoke','review')),
  actor_id uuid,
  designation_id uuid,
  capacity text,
  recorded_at timestamptz NOT NULL,
  valid_until timestamptz CHECK (isfinite(valid_until) AND valid_until > recorded_at),
  reason text,
  -- Each slot identifies exactly one immutable approval in this revision.
  first_slot text GENERATED ALWAYS AS (CASE WHEN action = 'release' THEN 'first' END) STORED,
  second_slot text GENERATED ALWAYS AS (CASE WHEN action = 'release' THEN 'second' END) STORED,
  access_granted boolean GENERATED ALWAYS AS (false) STORED,
  PRIMARY KEY (request_id, seq),
  UNIQUE (request_id, version, action),
  FOREIGN KEY (request_id, version) REFERENCES break_glass_intents,
  FOREIGN KEY (request_id, version, first_slot) REFERENCES break_glass_events (request_id, version, action),
  FOREIGN KEY (request_id, version, second_slot) REFERENCES break_glass_events (request_id, version, action),
  FOREIGN KEY (designation_id, actor_id, capacity) REFERENCES break_glass_designation_refs (id, actor_id, capacity),
  CHECK (CASE WHEN action = 'expire' THEN actor_id IS NULL ELSE actor_id IS NOT NULL END),
  CHECK (CASE WHEN action IN ('request','expire') THEN designation_id IS NULL AND capacity IS NULL
              ELSE designation_id IS NOT NULL AND capacity IS NOT NULL END),
  CHECK (action NOT IN ('revoke','deny','review') OR (reason IS NOT NULL AND reason ~ '[^[:space:]]')),
  CHECK (action <> 'release' OR
    (valid_until IS NOT NULL AND valid_until <= recorded_at + interval '30 minutes'))
);

CREATE UNIQUE INDEX break_glass_distinct_approvers
  ON gestoque_stock.break_glass_events (request_id, version, actor_id)
  WHERE action IN ('first','second');

CREATE FUNCTION gestoque_stock.check_break_glass_event()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE
  prev break_glass_events%ROWTYPE;
  applicant uuid;
  executor uuid;
  original uuid;
  deadline timestamptz;
BEGIN
  SELECT r.requester_id, i.executor_id, i.evidence_id INTO applicant, executor, original
    FROM break_glass_requests r JOIN break_glass_intents i ON i.request_id = r.id
    WHERE r.id = NEW.request_id AND i.version = NEW.version;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Missing Break-Glass intent' USING ERRCODE = '23503';
  END IF;

  -- A competing writer with a stale snapshot must collide on (request_id, seq).
  -- Never let a caller select a later slot or backdate an event.
  SELECT * INTO prev FROM break_glass_events
    WHERE request_id = NEW.request_id ORDER BY seq DESC LIMIT 1;
  NEW.seq := coalesce(prev.seq, 0) + 1;
  NEW.recorded_at := clock_timestamp();

  SELECT min(valid_until) INTO deadline FROM break_glass_events
    WHERE request_id = NEW.request_id AND version = prev.version
      AND action IN ('first','second','release');

  IF prev.action IN ('deny','complete','expire','revoke') THEN
    IF NEW.action <> 'review' OR NEW.version <> prev.version OR NEW.capacity <> 'reviewer'
       OR NEW.actor_id = executor OR EXISTS (
         SELECT FROM break_glass_events WHERE request_id = NEW.request_id
           AND action IN ('first','second') AND actor_id = NEW.actor_id
       ) THEN RAISE EXCEPTION 'Invalid post-closure evidence' USING ERRCODE = '23514'; END IF;
  ELSIF prev.action = 'review' THEN
    RAISE EXCEPTION 'Closed history' USING ERRCODE = '23514';
  ELSIF deadline IS NOT NULL AND NEW.recorded_at >= deadline THEN
    IF NEW.action <> 'expire' OR NEW.version <> prev.version THEN
      RAISE EXCEPTION 'Expired history' USING ERRCODE = '23514';
    END IF;
    NEW.recorded_at := deadline;
  ELSIF NEW.action = 'request' THEN
    IF NEW.version <> coalesce(prev.version, 0) + 1 OR prev.action = 'release'
       OR NEW.evidence_id <> original OR NEW.actor_id <> applicant THEN
      RAISE EXCEPTION 'Invalid intent revision' USING ERRCODE = '23514';
    END IF;
  ELSIF prev.seq IS NULL OR NEW.version <> prev.version OR NOT coalesce(CASE NEW.action
    WHEN 'first' THEN prev.action IN ('request','second') AND NEW.actor_id <> applicant
      AND NEW.capacity IN ('owner','delegate')
    WHEN 'second' THEN prev.action IN ('request','first') AND NEW.actor_id NOT IN (applicant, executor)
      AND NEW.capacity = 'independent-approver'
    WHEN 'release' THEN NEW.capacity = 'custodian' AND prev.action IN ('first','second')
      AND (deadline IS NULL OR NEW.valid_until <= deadline)
      AND EXISTS (SELECT FROM break_glass_events WHERE request_id = NEW.request_id
        AND version = NEW.version AND action IN ('first','second') AND action <> prev.action)
    WHEN 'complete' THEN prev.action = 'release' AND NEW.actor_id = executor AND NEW.capacity = 'executor'
    WHEN 'revoke' THEN NEW.capacity IN ('owner','security')
    WHEN 'deny' THEN NEW.actor_id <> applicant AND NEW.capacity IN ('owner','delegate','independent-approver')
      AND (SELECT count(*) FROM break_glass_events WHERE request_id = NEW.request_id
        AND version = NEW.version AND action IN ('first','second')) < 2
    ELSE false END, false) THEN
    RAISE EXCEPTION 'Invalid Break-Glass history' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER check_break_glass_event BEFORE INSERT ON gestoque_stock.break_glass_events
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.check_break_glass_event();

CREATE FUNCTION gestoque_stock.record_break_glass_intent()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
BEGIN
  INSERT INTO break_glass_events (request_id, version, evidence_id, action, actor_id)
    SELECT NEW.request_id, NEW.version, NEW.evidence_id, 'request', requester_id
    FROM break_glass_requests WHERE id = NEW.request_id;
  RETURN NEW;
END $$;
CREATE TRIGGER record_break_glass_intent AFTER INSERT ON gestoque_stock.break_glass_intents
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.record_break_glass_intent();

CREATE FUNCTION gestoque_stock.prevent_break_glass_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  RAISE EXCEPTION 'Immutable Break-Glass evidence' USING ERRCODE = '23514';
END $$;

DO $$
DECLARE rel text;
BEGIN
  FOREACH rel IN ARRAY ARRAY['break_glass_requests','break_glass_intents',
    'break_glass_designation_refs','break_glass_events'] LOOP
    EXECUTE format('ALTER TABLE gestoque_stock.%I ENABLE ROW LEVEL SECURITY', rel);
    EXECUTE format('REVOKE ALL ON gestoque_stock.%I FROM PUBLIC, gestoque_app, anon, authenticated', rel);
    EXECUTE format('CREATE TRIGGER immutable_history BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.%I
      FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change()', rel);
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION gestoque_stock.check_break_glass_event(),
  gestoque_stock.record_break_glass_intent(), gestoque_stock.prevent_break_glass_change()
  FROM PUBLIC, gestoque_app, anon, authenticated;
COMMIT;
