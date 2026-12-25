BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- Preserve 038 receipts. New decisions reference the exact generation, since
-- renewal changes the deadline. Historical invitations carry no bearer digest.
ALTER TABLE institutional_invitation_events RENAME COLUMN accepted_id TO response_id;
ALTER TABLE institutional_invitation_events
  DROP CONSTRAINT institutional_invitation_events_operation_check,
  DROP CONSTRAINT institutional_invitation_events_check1,
  DROP CONSTRAINT institutional_invitation_even_accepted_id_tenant_id_recipi_fkey,
  ADD COLUMN previous_id uuid,
  ADD COLUMN mechanism_hash bytea,
  ADD COLUMN refused boolean NOT NULL DEFAULT false,
  ADD COLUMN accepted_id uuid GENERATED ALWAYS AS
    (CASE WHEN operation='M1-025' AND result='success' AND NOT refused THEN invitation_id END) STORED UNIQUE,
  ADD COLUMN legacy_receipt uuid GENERATED ALWAYS AS
    (CASE WHEN operation='M1-025' AND result='success' AND previous_id IS NULL THEN invitation_id END) STORED,
  ADD CHECK (operation IN ('M1-020','M1-021','M1-022','M1-023','M1-024','M1-025')),
  ADD CHECK ((result='denied' AND proof_id IS NULL AND purpose IS NULL AND valid_until IS NULL
              AND previous_id IS NULL AND NOT refused AND mechanism_hash IS NULL)
    OR (result='success' AND proof_id IS NOT NULL AND purpose IS NOT NULL AND btrim(purpose)<>''
        AND valid_until IS NOT NULL AND isfinite(valid_until)
        AND (operation='M1-021' OR occurred_at < valid_until))),
  ADD CHECK (NOT refused OR operation='M1-025'),
  ADD UNIQUE (id,invitation_id,tenant_id,recipient_id),
  ADD FOREIGN KEY (previous_id,invitation_id,tenant_id,recipient_id)
    REFERENCES institutional_invitation_events (id,invitation_id,tenant_id,recipient_id),
  ADD FOREIGN KEY (legacy_receipt,tenant_id,recipient_id,intent_id,valid_until)
    REFERENCES institutional_invitation_events (issued_id,tenant_id,recipient_id,intent_id,valid_until);

-- NOT VALID exempts only existing, immutable 038 facts.
ALTER TABLE institutional_invitation_events ADD CONSTRAINT invitation_generation_shape CHECK (
  result='denied' OR (
    (previous_id IS NULL)=(operation='M1-020')
    AND (mechanism_hash IS NOT NULL)=(operation IN ('M1-020','M1-022','M1-023'))
    AND (mechanism_hash IS NULL OR octet_length(mechanism_hash)=32)
  )
) NOT VALID;
CREATE UNIQUE INDEX invitation_single_successor ON institutional_invitation_events(previous_id)
  WHERE previous_id IS NOT NULL AND operation <> 'M1-021';
CREATE UNIQUE INDEX invitation_unique_mechanism ON institutional_invitation_events(mechanism_hash)
  WHERE mechanism_hash IS NOT NULL;
CREATE INDEX invitation_success_history ON institutional_invitation_events(invitation_id)
  WHERE result='success' AND operation <> 'M1-021';

CREATE FUNCTION gestoque_stock.check_invitation_transition() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE prior institutional_invitation_events%ROWTYPE;
BEGIN
  IF NEW.result='denied' THEN RETURN NEW; END IF;
  IF NEW.operation='M1-020' THEN
    IF NEW.valid_until > NEW.occurred_at + interval '72 hours' THEN
      RAISE EXCEPTION 'Invalid initial invitation deadline';
    END IF;
    RETURN NEW;
  END IF;
  SELECT * INTO prior FROM institutional_invitation_events WHERE id=NEW.previous_id;
  IF NOT FOUND OR prior.result<>'success' OR prior.operation='M1-021'
     OR NEW.occurred_at<prior.occurred_at OR NEW.intent_id<>prior.intent_id OR NEW.purpose<>prior.purpose
     OR (NEW.operation<>'M1-023' AND NEW.valid_until<>prior.valid_until)
     OR (NEW.operation<>'M1-021' AND
        (prior.mechanism_hash IS NULL OR NEW.occurred_at>=prior.valid_until))
     OR (NEW.operation='M1-023' AND (NEW.valid_until<=prior.valid_until
         OR NEW.valid_until>NEW.occurred_at+interval '72 hours' OR NEW.proof_id=prior.proof_id)) THEN
    RAISE EXCEPTION 'Invalid invitation transition' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.check_invitation_transition() FROM PUBLIC;
CREATE TRIGGER invitation_transition BEFORE INSERT ON institutional_invitation_events
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.check_invitation_transition();
COMMIT;
