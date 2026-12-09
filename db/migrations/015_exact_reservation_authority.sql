BEGIN;
-- Explicit resource assignments; no implicit expansion of organizational scope.
CREATE TABLE gestoque_stock.reservation_grant_resources (
  grant_id uuid NOT NULL REFERENCES gestoque_stock.operation_grants(id),
  tenant_id text NOT NULL,
  reservation_id text NOT NULL,
  line_id text NOT NULL,
  PRIMARY KEY (grant_id, tenant_id, reservation_id, line_id),
  FOREIGN KEY (tenant_id, reservation_id, line_id)
    REFERENCES gestoque_stock.stock_reservation_lines(tenant_id, reservation_id, line_id)
);
ALTER TABLE gestoque_stock.reservation_grant_resources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.reservation_grant_resources FROM PUBLIC, gestoque_app, anon, authenticated;

CREATE FUNCTION gestoque_stock.read_exact_reservation_authority(
  p_operation text, p_instance uuid, p_reservation text, p_line text,
  p_quantity numeric, p_e text, p_s text
) RETURNS TABLE (
  rule_id uuid, mode text, minimum_approvals integer,
  requires_condition boolean, approver_identity_id uuid
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT e.rule_id, e.mode, e.minimum_approvals, e.requires_condition, e.approver_identity_id
  FROM gestoque_stock.reservation_authority_contexts c
  CROSS JOIN LATERAL gestoque_stock.read_combined_authority_evidence(p_operation,p_instance) e
  WHERE c.tenant_id = current_setting('gestoque.tenant_id',true)
    AND c.operation_code = p_operation AND c.operation_instance_id = p_instance
    AND c.reservation_id = p_reservation AND c.line_id = p_line
    AND c.requested_quantity = p_quantity AND p_quantity > 0
    AND p_quantity <= 9007199254740991 AND trunc(p_quantity) = p_quantity
    AND c.organizational_scope = p_e AND c.data_scope = p_s
    AND EXISTS (
      SELECT 1 FROM gestoque_stock.reservation_grant_resources x
      JOIN gestoque_stock.operation_grants g ON g.id=x.grant_id
      JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
      JOIN gestoque_stock.tenant_memberships m ON m.id=p.membership_id
      WHERE x.tenant_id=c.tenant_id AND x.reservation_id=c.reservation_id AND x.line_id=c.line_id
        AND m.tenant_id=c.tenant_id AND m.identity_id::text=current_setting('gestoque.identity_id',true)
        AND m.status='active' AND (m.valid_from IS NULL OR m.valid_from<=now())
        AND (m.valid_until IS NULL OR m.valid_until>=now())
        AND p.revoked_at IS NULL AND p.created_at<=now()
        AND g.operation_code=p_operation AND g.organizational_scope=p_e AND g.data_scope=p_s
        AND g.revoked_at IS NULL AND g.valid_from<=now()
        AND (g.valid_until IS NULL OR g.valid_until>=now())
    )
    AND (e.approver_identity_id IS NULL OR EXISTS (
      SELECT 1 FROM gestoque_stock.operation_approvals a
      JOIN gestoque_stock.reservation_grant_resources x ON x.grant_id=a.grant_id
      WHERE a.rule_id=e.rule_id AND a.tenant_id=c.tenant_id AND a.operation_code=p_operation
        AND a.operation_instance_id=p_instance AND a.approver_identity_id=e.approver_identity_id
        AND x.tenant_id=c.tenant_id AND x.reservation_id=c.reservation_id AND x.line_id=c.line_id
    ));
$$;
REVOKE ALL ON FUNCTION gestoque_stock.read_exact_reservation_authority(text,uuid,text,text,numeric,text,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;
COMMIT;
