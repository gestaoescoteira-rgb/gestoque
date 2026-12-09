BEGIN;

ALTER TABLE gestoque_stock.tenant_memberships
  ADD UNIQUE (tenant_id, id);
ALTER TABLE gestoque_stock.stock_reservations
  ADD UNIQUE (tenant_id, id, order_id);

CREATE TABLE gestoque_stock.scope_groups (
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  id text NOT NULL CHECK (btrim(id) <> ''),
  PRIMARY KEY (tenant_id, id)
);

CREATE TABLE gestoque_stock.scope_sections (
  tenant_id text NOT NULL,
  group_id text NOT NULL,
  id text NOT NULL CHECK (btrim(id) <> ''),
  PRIMARY KEY (tenant_id, group_id, id),
  FOREIGN KEY (tenant_id, group_id) REFERENCES gestoque_stock.scope_groups (tenant_id, id)
);

CREATE TABLE gestoque_stock.scope_associates (
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  id text NOT NULL CHECK (btrim(id) <> ''),
  personal_membership_id uuid,
  group_id text,
  section_id text,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, personal_membership_id)
    REFERENCES gestoque_stock.tenant_memberships (tenant_id, id),
  FOREIGN KEY (tenant_id, group_id) REFERENCES gestoque_stock.scope_groups (tenant_id, id),
  FOREIGN KEY (tenant_id, group_id, section_id)
    REFERENCES gestoque_stock.scope_sections (tenant_id, group_id, id),
  CHECK (section_id IS NULL OR group_id IS NOT NULL)
);

CREATE TABLE gestoque_stock.scope_orders (
  tenant_id text NOT NULL,
  id text NOT NULL CHECK (btrim(id) <> ''),
  requester_membership_id uuid NOT NULL,
  owner_membership_id uuid,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, requester_membership_id)
    REFERENCES gestoque_stock.tenant_memberships (tenant_id, id),
  FOREIGN KEY (tenant_id, owner_membership_id)
    REFERENCES gestoque_stock.tenant_memberships (tenant_id, id)
);

CREATE TABLE gestoque_stock.scope_order_items (
  tenant_id text NOT NULL,
  order_id text NOT NULL,
  id text NOT NULL CHECK (btrim(id) <> ''),
  associate_id text NOT NULL,
  PRIMARY KEY (tenant_id, order_id, id),
  FOREIGN KEY (tenant_id, order_id) REFERENCES gestoque_stock.scope_orders (tenant_id, id),
  FOREIGN KEY (tenant_id, associate_id) REFERENCES gestoque_stock.scope_associates (tenant_id, id)
);

CREATE TABLE gestoque_stock.reservation_line_order_items (
  tenant_id text NOT NULL,
  reservation_id text NOT NULL,
  line_id text NOT NULL,
  order_id text NOT NULL,
  order_item_id text NOT NULL,
  PRIMARY KEY (tenant_id, reservation_id, line_id),
  FOREIGN KEY (tenant_id, reservation_id, line_id)
    REFERENCES gestoque_stock.stock_reservation_lines (tenant_id, reservation_id, line_id),
  FOREIGN KEY (tenant_id, reservation_id, order_id)
    REFERENCES gestoque_stock.stock_reservations (tenant_id, id, order_id),
  FOREIGN KEY (tenant_id, order_id, order_item_id)
    REFERENCES gestoque_stock.scope_order_items (tenant_id, order_id, id)
);

CREATE TABLE gestoque_stock.scope_associate_relationships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL,
  membership_id uuid NOT NULL,
  associate_id text NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz,
  revoked_at timestamptz,
  FOREIGN KEY (tenant_id, membership_id) REFERENCES gestoque_stock.tenant_memberships (tenant_id, id),
  FOREIGN KEY (tenant_id, associate_id) REFERENCES gestoque_stock.scope_associates (tenant_id, id),
  CHECK (valid_until IS NULL OR valid_until >= valid_from),
  CHECK (revoked_at IS NULL OR revoked_at >= valid_from)
);

CREATE INDEX scope_associate_relationship_lookup
  ON gestoque_stock.scope_associate_relationships (tenant_id, membership_id, associate_id)
  WHERE revoked_at IS NULL;

CREATE TABLE gestoque_stock.scope_organization_responsibilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL,
  membership_id uuid NOT NULL,
  group_id text NOT NULL,
  section_id text,
  scope_level text NOT NULL,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz,
  revoked_at timestamptz,
  FOREIGN KEY (tenant_id, membership_id) REFERENCES gestoque_stock.tenant_memberships (tenant_id, id),
  FOREIGN KEY (tenant_id, group_id) REFERENCES gestoque_stock.scope_groups (tenant_id, id),
  FOREIGN KEY (tenant_id, group_id, section_id)
    REFERENCES gestoque_stock.scope_sections (tenant_id, group_id, id),
  CHECK ((scope_level = 'group' AND section_id IS NULL)
      OR (scope_level = 'section' AND section_id IS NOT NULL)),
  CHECK (valid_until IS NULL OR valid_until >= valid_from),
  CHECK (revoked_at IS NULL OR revoked_at >= valid_from)
);

CREATE INDEX scope_organization_responsibility_lookup
  ON gestoque_stock.scope_organization_responsibilities (tenant_id, membership_id, group_id, section_id)
  WHERE revoked_at IS NULL;

DO $$
DECLARE
  relation_name text;
BEGIN
  FOREACH relation_name IN ARRAY ARRAY[
    'scope_groups', 'scope_sections', 'scope_associates', 'scope_orders', 'scope_order_items',
    'reservation_line_order_items', 'scope_associate_relationships', 'scope_organization_responsibilities'
  ] LOOP
    EXECUTE format('ALTER TABLE gestoque_stock.%I ENABLE ROW LEVEL SECURITY', relation_name);
    EXECUTE format('REVOKE ALL ON gestoque_stock.%I FROM PUBLIC, gestoque_app, anon, authenticated', relation_name);
  END LOOP;
END $$;

-- Called after locking the line, operation context and its matching grant assignment.
CREATE FUNCTION gestoque_stock.lock_reservation_scope_relationships(
  p_tenant text, p_reservation text, p_line text, p_membership uuid, p_e text, p_s text
) RETURNS boolean
LANGUAGE plpgsql VOLATILE STRICT SET search_path = pg_catalog
AS $$
DECLARE
  subject record;
BEGIN
  IF p_e NOT IN ('E1', 'E2', 'E3') OR p_s NOT IN ('S1', 'S2', 'S3') THEN
    RETURN false;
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

REVOKE ALL ON FUNCTION gestoque_stock.lock_reservation_scope_relationships(text,text,text,uuid,text,text)
  FROM PUBLIC, gestoque_app, anon, authenticated;

COMMIT;
