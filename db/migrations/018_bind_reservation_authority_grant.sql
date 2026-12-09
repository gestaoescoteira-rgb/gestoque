BEGIN;
DROP FUNCTION gestoque_stock.read_verified_authority_attestations(text,uuid,text,text,numeric,text,text);
DROP FUNCTION gestoque_stock.read_exact_reservation_authority(text,uuid,text,text,numeric,text,text);

-- The same grant must match the actor's membership and profile and cover the line.
CREATE FUNCTION gestoque_stock.read_exact_reservation_authority(
  p_operation text, p_instance uuid, p_reservation text, p_line text,
  p_quantity numeric, p_e text, p_s text, p_membership uuid, p_profile text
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
        AND m.id=p_membership AND p.profile_code=p_profile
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
REVOKE ALL ON FUNCTION gestoque_stock.read_exact_reservation_authority(text,uuid,text,text,numeric,text,text,uuid,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;

CREATE FUNCTION gestoque_stock.read_verified_authority_attestations(
  p_operation text, p_instance uuid, p_reservation text, p_line text,
  p_quantity numeric, p_e text, p_s text, p_membership uuid, p_profile text
) RETURNS TABLE (rule_id uuid, kind text, definition_id uuid, verifier_identity_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT DISTINCT d.rule_id, d.kind, d.id, a.verified_by_identity_id
  FROM gestoque_stock.read_exact_reservation_authority(
    p_operation,p_instance,p_reservation,p_line,p_quantity,p_e,p_s,p_membership,p_profile
  ) e
  JOIN gestoque_stock.authority_evidence_definitions d ON d.rule_id=e.rule_id
  JOIN gestoque_stock.reservation_authority_attestations a ON a.definition_id=d.id
  JOIN gestoque_stock.authority_verifier_delegations v
    ON v.definition_id=d.id AND v.grant_id=a.verifier_grant_id
  JOIN gestoque_stock.operation_grants g ON g.id=v.grant_id
  JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
  JOIN gestoque_stock.tenant_memberships m ON m.id=p.membership_id
  JOIN gestoque_stock.reservation_grant_resources x ON x.grant_id=g.id
  WHERE d.tenant_id=current_setting('gestoque.tenant_id',true)
    AND d.operation_code=p_operation AND a.operation_instance_id=p_instance
    AND d.revoked_at IS NULL AND d.created_at<=a.verified_at
    AND NOT EXISTS (
      SELECT 1 FROM gestoque_stock.authority_evidence_definitions newer
      WHERE newer.rule_id=d.rule_id AND newer.kind=d.kind AND newer.version>d.version
    )
    AND a.revoked_at IS NULL AND a.verified_at<=now() AND a.valid_until>now()
    AND v.revoked_at IS NULL AND v.valid_from<=a.verified_at AND v.valid_until>now()
    AND m.identity_id=a.verified_by_identity_id AND m.tenant_id=d.tenant_id
    AND m.identity_id::text<>current_setting('gestoque.identity_id',true)
    AND m.status='active' AND (m.valid_from IS NULL OR m.valid_from<=a.verified_at)
    AND (m.valid_until IS NULL OR m.valid_until>=now())
    AND p.revoked_at IS NULL AND p.created_at<=a.verified_at
    AND g.revoked_at IS NULL AND g.valid_from<=a.verified_at
    AND (g.valid_until IS NULL OR g.valid_until>=now())
    AND g.operation_code=p_operation AND g.organizational_scope=p_e AND g.data_scope=p_s
    AND x.tenant_id=d.tenant_id AND x.reservation_id=p_reservation AND x.line_id=p_line;
$$;
REVOKE ALL ON FUNCTION gestoque_stock.read_verified_authority_attestations(text,uuid,text,text,numeric,text,text,uuid,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;
COMMIT;
