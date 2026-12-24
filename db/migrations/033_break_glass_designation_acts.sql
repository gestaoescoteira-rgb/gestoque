BEGIN;
SET LOCAL search_path = pg_catalog, gestoque_stock, pg_temp;

-- DEL-01..03. Immutable evidence index, never a source of trust by itself.
-- A scoped act covers exactly one immutable intent (including Tenant,
-- operation, resource, executor and scope). No wildcard or inherited profile.
CREATE TABLE gestoque_stock.break_glass_designation_acts (
  id uuid PRIMARY KEY,
  instrument_id uuid NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('association','mandate','designation','revocation')),
  actor_id uuid NOT NULL,
  issuer_id uuid NOT NULL,
  association_id uuid REFERENCES break_glass_designation_acts,
  mandate_id uuid REFERENCES break_glass_designation_acts,
  target_id uuid UNIQUE REFERENCES break_glass_designation_acts,
  intent_evidence_id uuid REFERENCES break_glass_intents(evidence_id),
  capacity text CHECK (capacity IN
    ('owner','delegate','independent-approver','security','reviewer','executor','custodian')),
  power text CHECK (power IN ('designate','revoke')),
  issued_at timestamptz(3) NOT NULL CHECK (isfinite(issued_at)),
  valid_from timestamptz(3) NOT NULL CHECK (isfinite(valid_from) AND valid_from >= issued_at),
  valid_until timestamptz(3) CHECK (isfinite(valid_until) AND valid_until > valid_from),
  registered_at timestamptz NOT NULL,
  designation_ref uuid GENERATED ALWAYS AS (CASE WHEN kind='designation' THEN id END) STORED,
  FOREIGN KEY (designation_ref,actor_id,capacity)
    REFERENCES break_glass_designation_refs(id,actor_id,capacity),
  CHECK ((kind='association') = (association_id IS NULL)),
  CHECK ((kind='revocation') = (target_id IS NOT NULL)),
  CHECK ((kind='mandate') = (power IS NOT NULL)),
  CHECK (kind IN ('designation','revocation') OR mandate_id IS NULL),
  CHECK ((kind IN ('designation','mandate')) = (intent_evidence_id IS NOT NULL)),
  CHECK ((kind IN ('designation','mandate')) = (capacity IS NOT NULL)),
  CHECK (kind <> 'revocation' OR (valid_from=issued_at AND valid_until IS NULL))
);
ALTER TABLE gestoque_stock.break_glass_designation_acts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.break_glass_designation_acts
  FROM PUBLIC, gestoque_app, gestoque_audit_writer, anon, authenticated;

CREATE FUNCTION gestoque_stock.check_break_glass_act()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, gestoque_stock, pg_temp AS $$
DECLARE
  binding break_glass_designation_acts%ROWTYPE;
  mandate break_glass_designation_acts%ROWTYPE;
  target break_glass_designation_acts%ROWTYPE;
  scope_id uuid := NEW.intent_evidence_id;
  responsibility text := NEW.capacity;
BEGIN
  -- Writers and readers lock in origin -> mandate -> designation order.
  -- Revocation conflicts with every proof using the target. An immutable
  -- negative lookup alone would not protect against concurrent insertion.
  IF NEW.kind <> 'association' THEN
    IF NEW.target_id=NEW.association_id THEN
      SELECT * INTO binding FROM break_glass_designation_acts
        WHERE id=NEW.association_id AND kind='association' FOR UPDATE;
    ELSE
      SELECT * INTO binding FROM break_glass_designation_acts
        WHERE id=NEW.association_id AND kind='association' FOR SHARE;
    END IF;
    IF NOT FOUND THEN RAISE EXCEPTION 'Missing owner association' USING ERRCODE='23503'; END IF;
    IF NEW.mandate_id IS NOT NULL THEN
      SELECT * INTO mandate FROM break_glass_designation_acts
        WHERE id=NEW.mandate_id AND kind='mandate' AND association_id=binding.id FOR SHARE;
      IF NOT FOUND THEN RAISE EXCEPTION 'Missing specific mandate' USING ERRCODE='23503'; END IF;
    END IF;
    IF NEW.kind='revocation' THEN
      SELECT * INTO target FROM break_glass_designation_acts
        WHERE id=NEW.target_id AND kind<>'revocation'
          AND (association_id=binding.id OR id=binding.id) FOR UPDATE;
      IF NOT FOUND OR NEW.actor_id<>target.actor_id OR NEW.issued_at<target.issued_at
         OR (NEW.mandate_id IS NOT NULL AND target.kind<>'designation') THEN
        RAISE EXCEPTION 'Invalid revocation target' USING ERRCODE='23514';
      END IF;
      scope_id := target.intent_evidence_id;
      responsibility := target.capacity;
    END IF;
    IF NEW.issuer_id<>coalesce(mandate.actor_id,binding.actor_id)
       OR (responsibility='owner' AND (NEW.kind='mandate' OR
           (NEW.kind='designation' AND NEW.actor_id<>binding.actor_id)))
       OR (NEW.mandate_id IS NOT NULL AND (
          mandate.power<>CASE WHEN NEW.kind='revocation' THEN 'revoke' ELSE 'designate' END
          OR mandate.intent_evidence_id<>scope_id OR mandate.capacity<>responsibility))
       OR EXISTS (SELECT FROM break_glass_designation_acts a
          WHERE a.id IN (binding.id,mandate.id)
            AND (a.valid_from>NEW.issued_at OR a.valid_until<=clock_timestamp()
              OR EXISTS (SELECT FROM break_glass_designation_acts r WHERE r.target_id=a.id))) THEN
      RAISE EXCEPTION 'Incompatible designating authority' USING ERRCODE='23514';
    END IF;
  END IF;
  NEW.registered_at := clock_timestamp();
  IF NEW.issued_at>NEW.registered_at THEN
    RAISE EXCEPTION 'Future instrument' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER bind_break_glass_act BEFORE INSERT ON gestoque_stock.break_glass_designation_acts
  FOR EACH ROW EXECUTE FUNCTION gestoque_stock.check_break_glass_act();
CREATE TRIGGER immutable_break_glass_acts BEFORE UPDATE OR DELETE OR TRUNCATE
  ON gestoque_stock.break_glass_designation_acts FOR EACH STATEMENT
  EXECUTE FUNCTION gestoque_stock.prevent_break_glass_change();
REVOKE ALL ON FUNCTION gestoque_stock.check_break_glass_act()
  FROM PUBLIC, gestoque_app, gestoque_audit_writer, anon, authenticated;
COMMIT;
