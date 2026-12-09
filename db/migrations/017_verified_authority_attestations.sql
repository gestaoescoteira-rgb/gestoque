BEGIN;
-- Explicit verifier delegation is separate from ordinary operation permission.
CREATE TABLE gestoque_stock.authority_verifier_delegations (
  definition_id uuid NOT NULL REFERENCES gestoque_stock.authority_evidence_definitions(id),
  grant_id uuid NOT NULL REFERENCES gestoque_stock.operation_grants(id),
  delegated_by_identity_id uuid NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz NOT NULL,
  revoked_at timestamptz,
  PRIMARY KEY (definition_id, grant_id),
  CHECK (valid_until > valid_from),
  CHECK (revoked_at IS NULL OR revoked_at >= valid_from)
);
ALTER TABLE gestoque_stock.authority_verifier_delegations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.authority_verifier_delegations FROM PUBLIC, gestoque_app, anon, authenticated;
ALTER TABLE gestoque_stock.reservation_authority_attestations
  ADD COLUMN verifier_grant_id uuid,
  ADD FOREIGN KEY (definition_id, verifier_grant_id)
    REFERENCES gestoque_stock.authority_verifier_delegations(definition_id, grant_id);

CREATE FUNCTION gestoque_stock.read_verified_authority_attestations(
  p_operation text, p_instance uuid, p_reservation text, p_line text,
  p_quantity numeric, p_e text, p_s text
) RETURNS TABLE (rule_id uuid, kind text, definition_id uuid, verifier_identity_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT DISTINCT d.rule_id, d.kind, d.id, a.verified_by_identity_id
  FROM gestoque_stock.read_exact_reservation_authority(
    p_operation,p_instance,p_reservation,p_line,p_quantity,p_e,p_s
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
REVOKE ALL ON FUNCTION gestoque_stock.read_verified_authority_attestations(text,uuid,text,text,numeric,text,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;
COMMIT;
