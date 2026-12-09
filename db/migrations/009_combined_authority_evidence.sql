BEGIN;
CREATE FUNCTION gestoque_stock.read_combined_authority_evidence(
  p_operation text, p_instance uuid
) RETURNS TABLE (
  rule_id uuid, mode text, minimum_approvals integer,
  requires_condition boolean, approver_identity_id uuid
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  WITH evidence AS MATERIALIZED (
    SELECT * FROM gestoque_stock.read_authority_evidence(p_operation, p_instance)
  )
  SELECT e.rule_id, e.mode, e.minimum_approvals, e.requires_condition,
    e.approver_identity_id FROM evidence e
  UNION
  SELECT e.rule_id, r.mode, r.minimum_approvals, r.requires_condition,
    e.approver_identity_id
  FROM evidence e
  JOIN gestoque_stock.operation_authority_requirements r ON r.rule_id = e.rule_id;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.read_combined_authority_evidence(text, uuid)
  FROM PUBLIC, anon, authenticated, gestoque_app;
COMMIT;
