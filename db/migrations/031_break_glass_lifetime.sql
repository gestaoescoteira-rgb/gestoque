BEGIN;

-- The BEFORE trigger in 030 runs before unique-index and FK waits. Recheck
-- after the RI_ConstraintTrigger checks, including the old revision's deadline
-- when a replacement request is appended. Preserve historical closure events.
CREATE FUNCTION gestoque_stock.recheck_break_glass_deadline()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE deadline timestamptz;
BEGIN
  SELECT min(valid_until) INTO deadline FROM break_glass_events
    WHERE request_id = NEW.request_id
      AND version = CASE WHEN NEW.action = 'request' THEN NEW.version - 1 ELSE NEW.version END
      AND seq <= NEW.seq AND action IN ('first','second','release');
  IF clock_timestamp() >= deadline THEN
    RAISE EXCEPTION 'Break-Glass deadline passed during append' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END $$;

CREATE TRIGGER z_recheck_break_glass_deadline
  AFTER INSERT ON gestoque_stock.break_glass_events
  FOR EACH ROW WHEN (NEW.action NOT IN ('expire','review'))
  EXECUTE FUNCTION gestoque_stock.recheck_break_glass_deadline();

-- Internal projection only. No access token, permission or mutation. Ignore
-- review for lifecycle purposes: it never supersedes a terminal decision.
CREATE FUNCTION gestoque_stock.read_break_glass_lifetime(
  p_request uuid, p_version integer, p_evidence uuid
) RETURNS TABLE (
  state text, head_seq bigint, checked_at timestamptz,
  deadline timestamptz, closed_at timestamptz, access_granted boolean
) LANGUAGE sql VOLATILE SECURITY INVOKER
SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
  WITH history AS MATERIALIZED (
    SELECT e.action, e.seq, e.recorded_at, e.valid_until
      FROM break_glass_intents i JOIN break_glass_events e USING (request_id,version)
     WHERE i.request_id = p_request AND i.version = p_version AND i.evidence_id = p_evidence
       AND NOT EXISTS (SELECT FROM break_glass_intents later
                        WHERE later.request_id = p_request AND later.version > p_version)
       AND e.action <> 'review'
  ), head AS (
    SELECT action, seq, recorded_at FROM history ORDER BY seq DESC LIMIT 1
  ), bounds AS MATERIALIZED (
    SELECT min(valid_until) FILTER (WHERE action IN ('first','second','release')) AS until_at,
           count(*) FILTER (WHERE action IN ('first','second')) AS approvals,
           max(recorded_at) AS latest, clock_timestamp() AS observed
      FROM history
  )
  SELECT CASE
    WHEN action = 'revoke' THEN 'REVOKED'
    WHEN action = 'complete' THEN 'COMPLETED'
    WHEN action = 'deny' THEN 'DENIED'
    WHEN action = 'expire' OR observed >= until_at THEN 'EXPIRED'
    WHEN action = 'release' THEN 'ACTIVE'
    WHEN approvals = 2 THEN 'APPROVED'
    WHEN approvals = 1 THEN 'PARTIALLY_APPROVED'
    ELSE 'REQUESTED' END,
    seq, observed, until_at,
    CASE WHEN action IN ('revoke','complete','deny','expire') THEN recorded_at
         WHEN observed >= until_at THEN until_at END,
    false
  FROM head CROSS JOIN bounds WHERE latest <= observed
$$;

REVOKE ALL ON FUNCTION gestoque_stock.recheck_break_glass_deadline(),
  gestoque_stock.read_break_glass_lifetime(uuid, integer, uuid)
  FROM PUBLIC, gestoque_app, anon, authenticated;
COMMIT;
