BEGIN;

-- CONV-09/10. The immutable chain is the quota ledger for all issuers.
-- Migration 039 already enforces succession and the 72-hour ceiling.
CREATE FUNCTION gestoque_stock.enforce_invitation_limits() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE
  resends bigint;
  renewals bigint;
  last_send timestamptz;
BEGIN
  IF current_setting('transaction_isolation') <> 'read committed' THEN
    RAISE EXCEPTION 'Invitation rotation requires read committed';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('invitation:' || NEW.invitation_id::text, 0));
  SELECT count(*) FILTER (WHERE operation='M1-022'),
         count(*) FILTER (WHERE operation='M1-023'), max(occurred_at)
    INTO resends, renewals, last_send
    FROM gestoque_stock.institutional_invitation_events
   WHERE invitation_id=NEW.invitation_id AND result='success'
     AND operation IN ('M1-020','M1-022','M1-023');

  -- Empty RETURNING lets the adapter audit a refusal without staging delivery.
  IF last_send IS NULL OR clock_timestamp() >= NEW.valid_until
     OR (NEW.operation='M1-022' AND
        (resends >= 3 OR least(clock_timestamp(), NEW.occurred_at) < last_send + interval '30 minutes'))
     OR (NEW.operation='M1-023' AND renewals >= 1) THEN
    RETURN NULL;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.enforce_invitation_limits() FROM PUBLIC;
CREATE TRIGGER invitation_limits BEFORE INSERT ON gestoque_stock.institutional_invitation_events
FOR EACH ROW WHEN (NEW.result='success' AND NEW.operation IN ('M1-022','M1-023'))
EXECUTE FUNCTION gestoque_stock.enforce_invitation_limits();

COMMIT;
