BEGIN;

-- Preserve the original start boundary and require the end of validity
-- to cover the actual read, including waits within the same transaction.
ALTER POLICY tenant_membership_context_read ON gestoque_stock.tenant_memberships
  USING (
    identity_id::text = current_setting('gestoque.identity_id', true)
    AND tenant_id = current_setting('gestoque.tenant_id', true)
    AND status = 'active'
    AND (valid_from IS NULL OR valid_from <= now())
    AND (valid_until IS NULL OR valid_until >= GREATEST(now(), clock_timestamp()))
  );

COMMIT;
