BEGIN;

ALTER TABLE gestoque_stock.reservation_authority_contexts
  ADD UNIQUE (tenant_id, operation_code, operation_instance_id, reservation_id, line_id);

-- A grant assignment covers a resource. This separate record identifies the
-- institutional decision that made the same resource necessary for this task.
CREATE TABLE gestoque_stock.reservation_operational_data_needs (
  tenant_id text NOT NULL,
  operation_code text NOT NULL,
  operation_instance_id uuid NOT NULL,
  grant_id uuid NOT NULL,
  reservation_id text NOT NULL,
  line_id text NOT NULL,
  source_reference text NOT NULL CHECK (btrim(source_reference) <> ''),
  valid_from timestamptz NOT NULL,
  valid_until timestamptz,
  revoked_at timestamptz,
  PRIMARY KEY (tenant_id, operation_code, operation_instance_id, grant_id),
  FOREIGN KEY (tenant_id, operation_code, operation_instance_id, reservation_id, line_id)
    REFERENCES gestoque_stock.reservation_authority_contexts
      (tenant_id, operation_code, operation_instance_id, reservation_id, line_id),
  FOREIGN KEY (grant_id, tenant_id, reservation_id, line_id)
    REFERENCES gestoque_stock.reservation_grant_resources (grant_id, tenant_id, reservation_id, line_id),
  CHECK (valid_until IS NULL OR valid_until >= valid_from),
  CHECK (revoked_at IS NULL OR revoked_at >= valid_from)
);
ALTER TABLE gestoque_stock.reservation_operational_data_needs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.reservation_operational_data_needs FROM PUBLIC, gestoque_app, anon, authenticated;

DROP FUNCTION gestoque_stock.lock_reservation_scope_relationships(text,text,text,uuid,text,text);

CREATE FUNCTION gestoque_stock.lock_reservation_scope_relationships(
  p_tenant text, p_reservation text, p_line text, p_membership uuid, p_e text, p_s text,
  p_operation text, p_instance uuid, p_grant uuid
) RETURNS boolean
LANGUAGE plpgsql VOLATILE STRICT SET search_path = pg_catalog
AS $$
DECLARE
  subject record;
BEGIN
  IF p_e NOT IN ('E1', 'E2', 'E3') OR p_s NOT IN ('S1', 'S2', 'S3') THEN
    RETURN false;
  END IF;
  IF p_s = 'S2' THEN
    PERFORM 1 FROM gestoque_stock.reservation_operational_data_needs n
      WHERE n.tenant_id = p_tenant AND n.operation_code = p_operation
        AND n.operation_instance_id = p_instance AND n.grant_id = p_grant
        AND n.reservation_id = p_reservation AND n.line_id = p_line
        AND n.revoked_at IS NULL AND n.valid_from <= now()
        AND (n.valid_until IS NULL OR n.valid_until >= now())
      FOR SHARE OF n;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
  END IF;
  IF p_e = 'E3' AND p_s IN ('S2', 'S3') THEN
    RETURN true;
  END IF;

  SELECT o.owner_membership_id, a.id AS associate_id, a.group_id, a.section_id
    INTO subject
    FROM gestoque_stock.reservation_line_order_items x
    JOIN gestoque_stock.scope_order_items i
      ON (i.tenant_id, i.order_id, i.id) = (x.tenant_id, x.order_id, x.order_item_id)
    JOIN gestoque_stock.scope_orders o ON (o.tenant_id, o.id) = (i.tenant_id, i.order_id)
    JOIN gestoque_stock.scope_associates a ON (a.tenant_id, a.id) = (i.tenant_id, i.associate_id)
    WHERE x.tenant_id = p_tenant AND x.reservation_id = p_reservation AND x.line_id = p_line
    FOR SHARE OF x, i, o, a;
  IF NOT FOUND OR (p_s = 'S1' AND subject.owner_membership_id IS DISTINCT FROM p_membership) THEN
    RETURN false;
  END IF;

  IF p_e = 'E1' THEN
    PERFORM 1 FROM gestoque_stock.scope_associate_relationships v
      WHERE v.tenant_id = p_tenant AND v.membership_id = p_membership
        AND v.associate_id = subject.associate_id AND v.revoked_at IS NULL
        AND v.valid_from <= now() AND (v.valid_until IS NULL OR v.valid_until >= now())
      FOR SHARE OF v;
    RETURN FOUND;
  END IF;

  IF p_e = 'E2' THEN
    PERFORM 1 FROM gestoque_stock.scope_organization_responsibilities v
      WHERE v.tenant_id = p_tenant AND v.membership_id = p_membership
        AND v.group_id = subject.group_id
        AND (v.scope_level = 'group' OR v.section_id = subject.section_id)
        AND v.revoked_at IS NULL
        AND v.valid_from <= now() AND (v.valid_until IS NULL OR v.valid_until >= now())
      FOR SHARE OF v;
    RETURN FOUND;
  END IF;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION gestoque_stock.lock_reservation_scope_relationships(text,text,text,uuid,text,text,text,uuid,uuid)
  FROM PUBLIC, gestoque_app, anon, authenticated;

COMMIT;
