BEGIN;
DO $$
DECLARE
  rule_id uuid;
BEGIN
  INSERT INTO gestoque_stock.operation_authority_rules
    (tenant_id, operation_code, mode, minimum_approvals, requires_condition, configured_by_identity_id)
  VALUES ('ci-authority-combined', 'CI-COMBINED', 'dual', 2, false, gen_random_uuid())
  RETURNING id INTO rule_id;
  INSERT INTO gestoque_stock.operation_authority_requirements
  VALUES (rule_id, 'conditional', 1, true);
  BEGIN
    INSERT INTO gestoque_stock.operation_authority_requirements
    VALUES (rule_id, 'dual', 1, false);
    RAISE EXCEPTION 'Invalid dual requirement accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF has_table_privilege('gestoque_app', 'gestoque_stock.operation_authority_requirements', 'SELECT')
     OR has_table_privilege('gestoque_app', 'gestoque_stock.operation_authority_requirements', 'INSERT') THEN
    RAISE EXCEPTION 'Application has direct authority requirement access';
  END IF;
END $$;
ROLLBACK;
