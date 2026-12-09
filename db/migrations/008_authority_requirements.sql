BEGIN;
-- Additional conjunctive requirements belong to the same versioned authority rule.
CREATE TABLE gestoque_stock.operation_authority_requirements (
  rule_id uuid NOT NULL REFERENCES gestoque_stock.operation_authority_rules(id),
  mode text NOT NULL CHECK (mode IN ('simple','dual','conditional','exceptional')),
  minimum_approvals integer NOT NULL CHECK (minimum_approvals >= 1),
  requires_condition boolean NOT NULL,
  PRIMARY KEY (rule_id, mode),
  CHECK (mode <> 'dual' OR minimum_approvals >= 2)
);
ALTER TABLE gestoque_stock.operation_authority_requirements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.operation_authority_requirements
  FROM PUBLIC, gestoque_app, anon, authenticated;
-- Existing primary rules remain mandatory. No runtime access is enabled here.
COMMIT;
