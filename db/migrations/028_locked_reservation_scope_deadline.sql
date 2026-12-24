BEGIN;

-- NULL denies. Infinity means every required scope has unbounded evidence.
-- Keep the original locking order and return the deadline of the locked matches.
CREATE FUNCTION gestoque_stock.lock_reservation_scope_deadline(
  p_tenant text, p_reservation text, p_line text, p_membership uuid, p_e text, p_s text,
  p_operation text, p_instance uuid, p_grant uuid,
  p_live_need jsonb, p_live_subject jsonb
) RETURNS timestamptz
LANGUAGE plpgsql VOLATILE SET search_path = pg_catalog
AS $$
DECLARE
  subject record;
  deadline timestamptz := 'infinity';
  relationship_deadline timestamptz;
BEGIN
  IF p_e IS NULL OR p_s IS NULL OR p_e NOT IN ('E1', 'E2', 'E3') OR p_s NOT IN ('S1', 'S2', 'S3') THEN
    RETURN NULL;
  END IF;
  IF p_s = 'S2' THEN
    IF p_live_need IS NULL OR p_live_need->>'revokedAt' IS NOT NULL
        OR p_tenant IS DISTINCT FROM p_live_need->>'tenantId'
        OR p_reservation IS DISTINCT FROM p_live_need->>'reservationId'
        OR p_line IS DISTINCT FROM p_live_need->>'lineId'
        OR p_operation IS DISTINCT FROM p_live_need->>'operation'
        OR p_instance::text IS DISTINCT FROM p_live_need->>'operationId'
        OR p_grant::text IS DISTINCT FROM p_live_need->>'grantId' THEN
      RETURN NULL;
    END IF;
    SELECT coalesce(n.valid_until, 'infinity') INTO deadline
      FROM gestoque_stock.reservation_operational_data_needs n
      WHERE n.tenant_id = p_tenant AND n.operation_code = p_operation
        AND n.operation_instance_id = p_instance AND n.grant_id = p_grant
        AND n.reservation_id = p_reservation AND n.line_id = p_line
        AND n.source_reference = p_live_need->>'reference'
        AND n.valid_from = (p_live_need->>'validFrom')::timestamptz
        AND n.valid_until IS NOT DISTINCT FROM (p_live_need->>'validUntil')::timestamptz
        AND n.revoked_at IS NULL AND n.valid_from <= now()
        AND (n.valid_until IS NULL OR n.valid_until >= now())
      FOR SHARE OF n;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
  END IF;
  IF p_e = 'E3' AND p_s IN ('S2', 'S3') THEN
    RETURN deadline;
  END IF;

  IF p_live_subject IS NULL
      OR p_tenant IS DISTINCT FROM p_live_subject->>'tenantId'
      OR p_reservation IS DISTINCT FROM p_live_subject->>'reservationId'
      OR p_line IS DISTINCT FROM p_live_subject->>'lineId'
      OR p_membership::text IS DISTINCT FROM p_live_subject->>'membershipId' THEN
    RETURN NULL;
  END IF;

  SELECT x.order_id, x.order_item_id, o.requester_membership_id, o.owner_membership_id,
         a.id AS associate_id, a.group_id, a.section_id
    INTO subject
    FROM gestoque_stock.reservation_line_order_items x
    JOIN gestoque_stock.scope_order_items i
      ON (i.tenant_id, i.order_id, i.id) = (x.tenant_id, x.order_id, x.order_item_id)
    JOIN gestoque_stock.scope_orders o ON (o.tenant_id, o.id) = (i.tenant_id, i.order_id)
    JOIN gestoque_stock.scope_associates a ON (a.tenant_id, a.id) = (i.tenant_id, i.associate_id)
    WHERE x.tenant_id = p_tenant AND x.reservation_id = p_reservation AND x.line_id = p_line
    FOR SHARE OF x, i, o, a;
  IF NOT FOUND
      OR subject.order_id IS DISTINCT FROM p_live_subject->>'orderId'
      OR subject.order_item_id IS DISTINCT FROM p_live_subject->>'orderItemId'
      OR subject.requester_membership_id::text IS DISTINCT FROM p_live_subject->>'requesterMembershipId'
      OR subject.owner_membership_id::text IS DISTINCT FROM p_live_subject->>'ownerMembershipId'
      OR subject.associate_id IS DISTINCT FROM p_live_subject->>'associateId'
      OR subject.group_id IS DISTINCT FROM p_live_subject->>'groupId'
      OR subject.section_id IS DISTINCT FROM p_live_subject->>'sectionId'
      OR (p_s = 'S1' AND subject.owner_membership_id IS DISTINCT FROM p_membership) THEN
    RETURN NULL;
  END IF;

  IF p_e = 'E1' THEN
    SELECT max(coalesce(locked.valid_until, 'infinity')) INTO relationship_deadline
    FROM (
      SELECT v.valid_until FROM gestoque_stock.scope_associate_relationships v
      JOIN jsonb_to_recordset(p_live_subject->'associateRelationships')
        AS live(id uuid, "validFrom" timestamptz, "validUntil" timestamptz, "revokedAt" timestamptz)
        ON live.id = v.id AND live."validFrom" = v.valid_from
        AND live."validUntil" IS NOT DISTINCT FROM v.valid_until AND live."revokedAt" IS NULL
      WHERE v.tenant_id = p_tenant AND v.membership_id = p_membership
        AND v.associate_id = subject.associate_id AND v.revoked_at IS NULL
        AND v.valid_from <= now() AND (v.valid_until IS NULL OR v.valid_until >= now())
      FOR SHARE OF v
    ) locked;
    IF relationship_deadline IS NULL THEN
      RETURN NULL;
    END IF;
    RETURN least(deadline, relationship_deadline);
  END IF;

  IF p_e = 'E2' THEN
    SELECT max(coalesce(locked.valid_until, 'infinity')) INTO relationship_deadline
    FROM (
      SELECT v.valid_until FROM gestoque_stock.scope_organization_responsibilities v
      JOIN jsonb_to_recordset(p_live_subject->'organizationResponsibilities')
        AS live(id uuid, "validFrom" timestamptz, "validUntil" timestamptz, "revokedAt" timestamptz)
        ON live.id = v.id AND live."validFrom" = v.valid_from
        AND live."validUntil" IS NOT DISTINCT FROM v.valid_until AND live."revokedAt" IS NULL
      WHERE v.tenant_id = p_tenant AND v.membership_id = p_membership
        AND v.group_id = subject.group_id
        AND (v.scope_level = 'group' OR v.section_id = subject.section_id)
        AND v.revoked_at IS NULL
        AND v.valid_from <= now() AND (v.valid_until IS NULL OR v.valid_until >= now())
      FOR SHARE OF v
    ) locked;
    IF relationship_deadline IS NULL THEN
      RETURN NULL;
    END IF;
    RETURN least(deadline, relationship_deadline);
  END IF;

  RETURN deadline;
END;
$$;

REVOKE ALL ON FUNCTION gestoque_stock.lock_reservation_scope_deadline(text,text,text,uuid,text,text,text,uuid,uuid,jsonb,jsonb)
  FROM PUBLIC, gestoque_app, anon, authenticated;

CREATE OR REPLACE FUNCTION gestoque_stock.lock_reservation_scope_relationships(
  p_tenant text, p_reservation text, p_line text, p_membership uuid, p_e text, p_s text,
  p_operation text, p_instance uuid, p_grant uuid,
  p_live_need jsonb, p_live_subject jsonb
) RETURNS boolean
LANGUAGE sql VOLATILE SET search_path = pg_catalog
AS $$
  SELECT coalesce(gestoque_stock.lock_reservation_scope_deadline(
    p_tenant, p_reservation, p_line, p_membership, p_e, p_s,
    p_operation, p_instance, p_grant, p_live_need, p_live_subject
  ) >= clock_timestamp(), false);
$$;

COMMIT;
