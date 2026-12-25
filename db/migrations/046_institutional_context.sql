BEGIN;

-- Preserve the dedicated writer's existing EXECUTE grant and the row lock.
CREATE OR REPLACE FUNCTION gestoque_stock.establish_authenticated_tenant_context(p_identity uuid, p_tenant text)
RETURNS SETOF gestoque_stock.tenant_memberships
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
  membership gestoque_stock.tenant_memberships;
  recorded_membership uuid;
  evidence_until timestamptz := 'infinity';
BEGIN
  -- Serialize with first-access checks before locking the membership.
  PERFORM pg_advisory_xact_lock_shared(hashtextextended('invitation:'||a.invitation_id::text,0))
    FROM gestoque_stock.invited_activation_events a
   WHERE a.tenant_id=p_tenant AND a.subject_id=p_identity
     AND a.operation='M1-004' AND a.result='success';
  SELECT m.* INTO membership
  FROM gestoque_stock.tenant_memberships m
  WHERE m.identity_id = p_identity
    AND m.tenant_id = p_tenant
    AND m.status = 'active'
    AND (m.valid_from IS NULL OR m.valid_from <= now())
    AND (m.valid_until IS NULL OR m.valid_until >= now())
  FOR SHARE OF m;

  -- Existing independent links retain their context contract. For an
  -- institutional origin require the exact verified first-access chain.
  -- A context never confers operation authority.
  IF membership.id IS NOT NULL AND EXISTS (
    SELECT FROM gestoque_stock.institutional_identities i
    WHERE i.identity_id=p_identity AND i.origin_tenant_id=p_tenant
  ) THEN
    BEGIN
    SELECT least(f.valid_until,a.valid_until,o.valid_until,g.valid_until,admin.valid_until)
    INTO evidence_until
    FROM gestoque_stock.invited_membership_events e
    JOIN gestoque_stock.invited_activation_events a ON a.association_id=e.id
      AND a.operation='M1-004' AND a.result='success'
    JOIN gestoque_stock.invited_activation_events o ON o.association_id=e.id
      AND o.operation='onboarding' AND o.result='success' AND o.requirements_id=a.requirements_id
    JOIN gestoque_stock.invited_activation_events f ON f.association_id=e.id
      AND f.operation='first_access_check' AND f.result='success' AND f.actor_id=p_identity
      AND f.requirements_id=a.requirements_id AND f.decision_id=a.decision_id AND f.grant_id=a.grant_id
    JOIN gestoque_stock.operation_grants g ON g.id=a.grant_id
    JOIN gestoque_stock.membership_profiles p ON p.id=g.membership_profile_id
    JOIN gestoque_stock.tenant_memberships admin ON admin.id=p.membership_id
    WHERE e.membership_id=membership.id AND e.operation='M1-008' AND e.result='success'
      AND e.actor_id=membership.granted_by_identity_id
      AND e.valid_from IS NOT DISTINCT FROM membership.valid_from
      AND e.valid_until IS NOT DISTINCT FROM membership.valid_until
      AND admin.identity_id=a.actor_id AND admin.tenant_id=p_tenant AND admin.status='active'
      AND p.profile_code='administrador_tenant' AND p.revoked_at IS NULL
      AND g.operation_code='PER-030' AND g.organizational_scope='E3' AND g.data_scope='S2'
      AND g.revoked_at IS NULL AND greatest(g.valid_from,p.created_at,admin.valid_from)<=clock_timestamp()
      AND NOT EXISTS (SELECT FROM gestoque_stock.invited_activation_events d
        WHERE d.actor_id=p_identity AND d.tenant_id=p_tenant AND d.subject_id=p_identity
        AND d.invitation_id=e.invitation_id AND d.intent_id=e.intent_id
        AND d.operation='first_access_check' AND d.result='denied' AND d.occurred_at>=f.occurred_at)
    ORDER BY f.occurred_at DESC LIMIT 1 FOR SHARE OF admin,p,g NOWAIT;
    EXCEPTION WHEN lock_not_available THEN
      -- A lifecycle writer may hold the administrator before the subject.
      -- Deny and audit rather than reversing that lock order.
      evidence_until := NULL;
    END;
  END IF;

  -- INSERT acquires its target relation lock before evaluating the source.
  -- Use one instant for eligibility and the immutable event timestamp.
  WITH decision AS MATERIALIZED (SELECT clock_timestamp() AS checked_at)
  INSERT INTO gestoque_stock.audit_events
    (occurred_at, actor_identity_id, tenant_id, entity_type, entity_id, action, result)
  SELECT checked_at, p_identity, p_tenant, 'tenant_membership', eligible_id,
         'establish_tenant_context', CASE WHEN eligible_id IS NULL THEN 'denied' ELSE 'succeeded' END
  FROM (
    SELECT checked_at,
           CASE WHEN (membership.valid_from IS NULL OR membership.valid_from <= checked_at)
                 AND (membership.valid_until IS NULL OR membership.valid_until >= checked_at)
                AND checked_at < evidence_until THEN membership.id END AS eligible_id
    FROM decision
  ) eligibility
  RETURNING entity_id INTO recorded_membership;

  IF recorded_membership IS NOT NULL THEN
    RETURN NEXT membership;
  END IF;
END;
$$;

COMMIT;
