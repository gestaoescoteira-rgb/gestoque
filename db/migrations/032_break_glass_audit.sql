BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Serialize the historical projection with new appends.
LOCK TABLE gestoque_stock.break_glass_events IN SHARE ROW EXCLUSIVE MODE;

-- Preserve the membership contract (023/025). Only platform incidents have
-- no Tenant and only automatic expiry has no individual actor.
ALTER TABLE gestoque_stock.audit_events
  ALTER COLUMN actor_identity_id DROP NOT NULL,
  ALTER COLUMN tenant_id DROP NOT NULL,
  DROP CONSTRAINT audit_events_entity_type_check,
  DROP CONSTRAINT audit_events_action_check,
  DROP CONSTRAINT audit_events_result_check,
  ADD CONSTRAINT audit_events_contract CHECK (
    (entity_type = 'tenant_membership' AND action = 'establish_tenant_context'
      AND actor_identity_id IS NOT NULL AND tenant_id IS NOT NULL
      AND ((result = 'succeeded' AND entity_id IS NOT NULL)
        OR (result = 'denied' AND entity_id IS NULL)))
    OR (entity_type = 'break_glass_event' AND entity_id IS NOT NULL
      AND action IN ('request','first','second','deny','release','expire','revoke','complete','review')
      AND (actor_identity_id IS NULL) = (action = 'expire')
      AND result = CASE WHEN action = 'deny' THEN 'denied' ELSE 'recorded' END)
  );

CREATE UNIQUE INDEX audit_break_glass_once ON gestoque_stock.audit_events(entity_id)
  WHERE entity_type = 'break_glass_event';

-- Evidence UUID is the immutable event key. Keep sensitive detail in its
-- original rows, including the precise revision, participants and resource.
CREATE VIEW gestoque_stock.break_glass_audit_history WITH (security_invoker = true) AS
  SELECT a.id AS audit_id, a.occurred_at, a.actor_identity_id, a.tenant_id, a.action, a.result,
         r.id AS request_id, r.incident_id, r.correlation_id, r.context_kind, r.requester_id,
         i.version, i.evidence_id AS intent_evidence_id, i.executor_id, i.operation_code,
         i.resource_id, i.purpose, i.scope_code, i.e4_approval_id, i.justification,
         e.seq, e.evidence_id, e.capacity, e.designation_id, e.valid_until, e.reason, e.access_granted
    FROM audit_events a JOIN break_glass_events e ON e.evidence_id = a.entity_id
    JOIN break_glass_intents i USING (request_id,version)
    JOIN break_glass_requests r ON r.id = e.request_id
   WHERE a.entity_type = 'break_glass_event';

CREATE FUNCTION gestoque_stock.validate_break_glass_audit()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
BEGIN
  IF TG_OP = 'TRUNCATE' THEN
    IF EXISTS (SELECT FROM break_glass_events) THEN
      RAISE EXCEPTION 'Immutable Break-Glass audit' USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
  END IF;
  IF NOT EXISTS (
    SELECT FROM break_glass_events e JOIN break_glass_requests r ON r.id = e.request_id
     WHERE e.evidence_id = NEW.entity_id AND e.action = NEW.action
       AND e.recorded_at = NEW.occurred_at
       AND e.actor_id IS NOT DISTINCT FROM NEW.actor_identity_id
       AND r.tenant_id IS NOT DISTINCT FROM NEW.tenant_id
  ) THEN
    RAISE EXCEPTION 'Audit does not match Break-Glass evidence' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER validate_break_glass_audit BEFORE INSERT ON gestoque_stock.audit_events
  FOR EACH ROW WHEN (NEW.entity_type = 'break_glass_event')
  EXECUTE FUNCTION gestoque_stock.validate_break_glass_audit();
CREATE TRIGGER protect_break_glass_audit BEFORE UPDATE ON gestoque_stock.audit_events
  FOR EACH ROW WHEN (OLD.entity_type = 'break_glass_event' OR NEW.entity_type = 'break_glass_event')
  EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change();
CREATE TRIGGER protect_break_glass_audit_delete BEFORE DELETE ON gestoque_stock.audit_events
  FOR EACH ROW WHEN (OLD.entity_type = 'break_glass_event')
  EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change();
CREATE TRIGGER protect_break_glass_audit_truncate BEFORE TRUNCATE ON gestoque_stock.audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.validate_break_glass_audit();

CREATE FUNCTION gestoque_stock.audit_break_glass_event()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
BEGIN
  INSERT INTO audit_events
    (occurred_at, actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  SELECT NEW.recorded_at, NEW.actor_id, r.tenant_id, 'break_glass_event', NEW.evidence_id,
         NEW.action, CASE WHEN NEW.action = 'deny' THEN 'denied' ELSE 'recorded' END
    FROM break_glass_requests r WHERE r.id = NEW.request_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Missing Break-Glass audit event' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;

-- Run before the post-wait deadline check in 031 so an audit lock cannot
-- extend the lifetime. Any failure rolls back both records.
CREATE TRIGGER audit_break_glass_event AFTER INSERT ON gestoque_stock.break_glass_events
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.audit_break_glass_event();

INSERT INTO gestoque_stock.audit_events
  (occurred_at, actor_identity_id, tenant_id, entity_type, entity_id, action, result)
SELECT e.recorded_at, e.actor_id, r.tenant_id, 'break_glass_event', e.evidence_id,
       e.action, CASE WHEN e.action = 'deny' THEN 'denied' ELSE 'recorded' END
  FROM break_glass_events e JOIN break_glass_requests r ON r.id = e.request_id;

-- Fixed elapsed hours, including across time zone changes. Late reviews
-- remain distinguishable from overdue requests without a review.
CREATE FUNCTION gestoque_stock.break_glass_review_timing(
  closed_at timestamptz, reviewed_at timestamptz, checked_at timestamptz
) RETURNS TABLE (due_at timestamptz, status text)
LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
  SELECT due, CASE
    WHEN reviewed_at IS NULL THEN CASE WHEN checked_at > due THEN 'OVERDUE' ELSE 'PENDING' END
    WHEN reviewed_at > due THEN 'REVIEWED_LATE'
    ELSE 'REVIEWED' END
  FROM (SELECT closed_at + interval '24 hours' AS due) bounds
  WHERE closed_at IS NOT NULL
$$;

CREATE VIEW gestoque_stock.break_glass_reviews WITH (security_invoker = true) AS
  SELECT i.request_id, i.version, i.evidence_id AS intent_evidence_id, r.context_kind, r.tenant_id,
         life.state, life.closed_at, timing.due_at, timing.status,
         review.actor_identity_id AS reviewer_id, review.occurred_at AS reviewed_at,
         review.audit_id AS review_audit_id, life.access_granted
    FROM break_glass_intents i JOIN break_glass_requests r ON r.id = i.request_id
    CROSS JOIN LATERAL read_break_glass_lifetime(i.request_id,i.version,i.evidence_id) life
    LEFT JOIN break_glass_audit_history review ON review.request_id = i.request_id
      AND review.version = i.version AND review.action = 'review'
    CROSS JOIN LATERAL break_glass_review_timing(life.closed_at,review.occurred_at,life.checked_at) timing;

REVOKE ALL ON gestoque_stock.break_glass_audit_history, gestoque_stock.break_glass_reviews
  FROM PUBLIC, gestoque_app, anon, authenticated, gestoque_audit_writer;
REVOKE ALL ON FUNCTION gestoque_stock.validate_break_glass_audit(),
  gestoque_stock.audit_break_glass_event(),
  gestoque_stock.break_glass_review_timing(timestamptz,timestamptz,timestamptz)
  FROM PUBLIC, gestoque_app, anon, authenticated, gestoque_audit_writer;
COMMIT;
