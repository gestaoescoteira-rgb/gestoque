BEGIN;

-- Internal evidence only. No token, delivery channel, default duration,
-- account transition, membership or grant. A denial can name an unknown ID.
CREATE TABLE gestoque_stock.institutional_invitation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation text NOT NULL CHECK (operation IN ('M1-020','M1-025')),
  invitation_id uuid NOT NULL,
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  actor_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  intent_id uuid NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  result text NOT NULL CHECK (result IN ('success','denied')),
  proof_id uuid,
  purpose text,
  valid_until timestamptz,
  access_granted boolean GENERATED ALWAYS AS (false) STORED,
  issued_id uuid GENERATED ALWAYS AS
    (CASE WHEN operation='M1-020' AND result='success' THEN invitation_id END) STORED UNIQUE,
  accepted_id uuid GENERATED ALWAYS AS
    (CASE WHEN operation='M1-025' AND result='success' THEN invitation_id END) STORED UNIQUE,
  verified_recipient uuid GENERATED ALWAYS AS
    (CASE WHEN result='success' THEN recipient_id END) STORED
    REFERENCES gestoque_stock.institutional_identities(identity_id),
  CHECK (result='denied' OR operation <> 'M1-025' OR actor_id=recipient_id),
  CHECK ((result='denied' AND proof_id IS NULL AND purpose IS NULL AND valid_until IS NULL)
      OR (result='success' AND proof_id IS NOT NULL AND purpose IS NOT NULL
          AND btrim(purpose) <> '' AND valid_until IS NOT NULL AND isfinite(valid_until)
          AND occurred_at < valid_until)),
  UNIQUE (issued_id,tenant_id,recipient_id,intent_id,valid_until),
  FOREIGN KEY (accepted_id,tenant_id,recipient_id,intent_id,valid_until)
    REFERENCES gestoque_stock.institutional_invitation_events
      (issued_id,tenant_id,recipient_id,intent_id,valid_until)
);

ALTER TABLE gestoque_stock.institutional_invitation_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.institutional_invitation_events
  FROM PUBLIC, gestoque_app, gestoque_audit_writer, anon, authenticated;
CREATE TRIGGER immutable_institutional_invitation_events
  BEFORE UPDATE OR DELETE OR TRUNCATE ON gestoque_stock.institutional_invitation_events
  FOR EACH STATEMENT EXECUTE FUNCTION gestoque_stock.prevent_institutional_identity_change();

COMMIT;
