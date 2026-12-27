BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Empty trust store. Only externally verified institutional evidence belongs
-- here. No provisioning function, login, default subject or implicit owner.
CREATE TABLE gestoque_stock.root_mandates (
  basis uuid PRIMARY KEY,
  subject_id uuid NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz NOT NULL,
  revoked_at timestamptz,
  CHECK (isfinite(valid_from) AND isfinite(valid_until) AND valid_from < valid_until),
  CHECK (subject_id <> '00000000-0000-0000-0000-000000000000' AND
         basis <> '00000000-0000-0000-0000-000000000000')
);
-- Replacement requires explicit retirement, including after expiration.
CREATE UNIQUE INDEX one_root_mandate ON root_mandates ((true)) WHERE revoked_at IS NULL;
ALTER TABLE root_mandates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON root_mandates FROM PUBLIC, anon, authenticated, gestoque_app;
CREATE TRIGGER root_mandate_revocation BEFORE UPDATE ON root_mandates
  FOR EACH ROW EXECUTE FUNCTION only_identity_revocation();
CREATE TRIGGER root_mandate_history BEFORE DELETE OR TRUNCATE ON root_mandates
  FOR EACH STATEMENT EXECUTE FUNCTION prevent_institutional_identity_change();

-- Internal only. Hold the mandate and session locks until the audited
-- decision commits. Neither the result nor a serialized object is a grant.
CREATE FUNCTION gestoque_stock.lock_root_identity(who uuid, sid uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE mandate root_mandates; checked timestamptz;
BEGIN
  SELECT * INTO mandate FROM root_mandates
    WHERE subject_id=who AND revoked_at IS NULL FOR SHARE;
  IF NOT FOUND OR NOT session_after_cutoff(who,sid,mandate.valid_from) THEN
    RETURN NULL;
  END IF;
  checked:=clock_timestamp();
  IF checked < mandate.valid_from OR checked >= mandate.valid_until THEN RETURN NULL; END IF;
  RETURN mandate.basis;
END;
$$;
REVOKE ALL ON FUNCTION lock_root_identity(uuid,uuid) FROM PUBLIC, anon, authenticated, gestoque_app;
COMMIT;
