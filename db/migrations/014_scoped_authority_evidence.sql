BEGIN;
CREATE OR REPLACE FUNCTION gestoque_stock.read_authority_evidence(
  p_operation text, p_instance uuid
) RETURNS TABLE (
  rule_id uuid, mode text, minimum_approvals integer,
  requires_condition boolean, approver_identity_id uuid
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  SELECT r.id, r.mode, r.minimum_approvals, r.requires_condition,
    a.approver_identity_id
  FROM gestoque_stock.operation_authority_rules r
  LEFT JOIN gestoque_stock.operation_approvals a ON a.rule_id = r.id
    AND a.operation_instance_id = p_instance
    AND a.reservation_context_instance_id = p_instance
    AND EXISTS (
      SELECT 1 FROM gestoque_stock.reservation_authority_contexts c
      JOIN gestoque_stock.stock_reservations s
        ON s.tenant_id = c.tenant_id AND s.id = c.reservation_id
      JOIN gestoque_stock.stock_reservation_lines l
        ON l.tenant_id = c.tenant_id AND l.reservation_id = c.reservation_id
        AND l.line_id = c.line_id
      WHERE c.tenant_id = r.tenant_id AND c.operation_code = r.operation_code
        AND c.operation_instance_id = p_instance
        AND c.organizational_scope IS NOT NULL
        AND c.data_scope IS NOT NULL
        AND s.status = c.expected_status
        AND c.expected_event_sequence = (
          SELECT max(e.event_sequence) FROM gestoque_stock.stock_reservation_events e
          WHERE e.tenant_id = c.tenant_id AND e.reservation_id = c.reservation_id
        )
        AND c.requested_quantity <= l.allocated_quantity - l.fulfilled_quantity - l.released_quantity
    )
    AND a.revoked_at IS NULL AND a.created_at <= now()
    AND EXISTS (
      SELECT 1 FROM gestoque_stock.operation_grants g
      JOIN gestoque_stock.membership_profiles p ON p.id = g.membership_profile_id
      JOIN gestoque_stock.tenant_memberships m ON m.id = p.membership_id
      WHERE g.id = a.grant_id AND g.operation_code = r.operation_code
        AND EXISTS (
          SELECT 1 FROM gestoque_stock.reservation_authority_contexts c
          WHERE c.tenant_id = r.tenant_id AND c.operation_code = r.operation_code
            AND c.operation_instance_id = p_instance
            AND c.organizational_scope = g.organizational_scope AND c.data_scope = g.data_scope
        )
        AND m.identity_id = a.approver_identity_id AND m.tenant_id = r.tenant_id
        AND m.status = 'active'
        AND (m.valid_from IS NULL OR m.valid_from <= now())
        AND (m.valid_until IS NULL OR m.valid_until >= now())
        AND p.revoked_at IS NULL AND p.created_at <= a.created_at
        AND g.revoked_at IS NULL AND g.valid_from <= a.created_at
        AND (g.valid_until IS NULL OR g.valid_until >= now())
    )
  WHERE r.tenant_id = current_setting('gestoque.tenant_id', true)
    AND r.operation_code = p_operation AND p_instance IS NOT NULL
    AND r.revoked_at IS NULL AND r.created_at <= now()
    AND EXISTS (
      SELECT 1 FROM gestoque_stock.tenant_memberships m
      JOIN gestoque_stock.membership_profiles p ON p.membership_id = m.id
      JOIN gestoque_stock.operation_grants g ON g.membership_profile_id = p.id
      WHERE m.identity_id::text = current_setting('gestoque.identity_id', true)
        AND m.tenant_id = r.tenant_id AND m.status = 'active'
        AND (m.valid_from IS NULL OR m.valid_from <= now())
        AND (m.valid_until IS NULL OR m.valid_until >= now())
        AND p.revoked_at IS NULL AND p.created_at <= now()
        AND EXISTS (
          SELECT 1 FROM gestoque_stock.reservation_authority_contexts c
          WHERE c.tenant_id = r.tenant_id AND c.operation_code = r.operation_code
            AND c.operation_instance_id = p_instance
            AND c.organizational_scope = g.organizational_scope AND c.data_scope = g.data_scope
        )
        AND g.operation_code = p_operation AND g.revoked_at IS NULL
        AND g.valid_from <= now()
        AND (g.valid_until IS NULL OR g.valid_until >= now())
    );
$$;
REVOKE ALL ON FUNCTION gestoque_stock.read_authority_evidence(text, uuid)
  FROM PUBLIC, anon, authenticated, gestoque_app;
-- Keep inaccessible until resource-specific authorization is integrated.
COMMIT;
