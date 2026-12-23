BEGIN;

-- The approval is the revocation anchor. No historical approval implies a release.
ALTER TABLE gestoque_stock.operation_approvals
  ADD UNIQUE (id, tenant_id, operation_code, reservation_context_instance_id,
              approver_identity_id, grant_id, rule_id);
ALTER TABLE gestoque_stock.reservation_line_order_items
  ADD UNIQUE (tenant_id, reservation_id, line_id, order_id, order_item_id);
ALTER TABLE gestoque_stock.tenant_memberships
  ADD UNIQUE (tenant_id, id, identity_id);
ALTER TABLE gestoque_stock.reservation_authority_attestations
  ADD UNIQUE (id, tenant_id, operation_code, operation_instance_id);

-- Evidence at grant time only. No order event, balance mutation or consumption.
-- Quantity, expected state and sequence belong to the immutable reservation context.
CREATE TABLE gestoque_stock.cancellation_release_authorizations (
  approval_id uuid PRIMARY KEY,
  tenant_id text NOT NULL,
  operation_code text NOT NULL CHECK (operation_code = 'PER-005'),
  operation_instance_id uuid NOT NULL,
  effect_code text NOT NULL CHECK (effect_code = 'M5-D12'),
  effect_instance_id uuid NOT NULL,
  requester_identity_id uuid NOT NULL,
  approver_identity_id uuid NOT NULL CHECK (approver_identity_id <> requester_identity_id),
  membership_id uuid NOT NULL,
  grant_id uuid NOT NULL,
  rule_id uuid NOT NULL,
  attestation_id uuid NOT NULL,
  order_id text NOT NULL,
  order_item_id text NOT NULL,
  reservation_id text NOT NULL,
  line_id text NOT NULL,
  correlation_id text NOT NULL CHECK (btrim(correlation_id) <> ''),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  valid_until timestamptz NOT NULL CHECK (valid_until > recorded_at),
  UNIQUE (tenant_id, operation_instance_id),
  UNIQUE (tenant_id, effect_instance_id),
  FOREIGN KEY (approval_id, tenant_id, operation_code, operation_instance_id,
               approver_identity_id, grant_id, rule_id)
    REFERENCES gestoque_stock.operation_approvals
      (id, tenant_id, operation_code, reservation_context_instance_id,
       approver_identity_id, grant_id, rule_id),
  FOREIGN KEY (tenant_id, membership_id, approver_identity_id)
    REFERENCES gestoque_stock.tenant_memberships (tenant_id, id, identity_id),
  FOREIGN KEY (requester_identity_id, tenant_id)
    REFERENCES gestoque_stock.tenant_memberships (identity_id, tenant_id),
  FOREIGN KEY (tenant_id, operation_code, operation_instance_id, reservation_id, line_id)
    REFERENCES gestoque_stock.reservation_authority_contexts
      (tenant_id, operation_code, operation_instance_id, reservation_id, line_id),
  FOREIGN KEY (tenant_id, operation_code, operation_instance_id, grant_id)
    REFERENCES gestoque_stock.reservation_operational_data_needs
      (tenant_id, operation_code, operation_instance_id, grant_id),
  FOREIGN KEY (tenant_id, reservation_id, line_id, order_id, order_item_id)
    REFERENCES gestoque_stock.reservation_line_order_items
      (tenant_id, reservation_id, line_id, order_id, order_item_id),
  FOREIGN KEY (attestation_id, tenant_id, operation_code, operation_instance_id)
    REFERENCES gestoque_stock.reservation_authority_attestations
      (id, tenant_id, operation_code, operation_instance_id)
);
ALTER TABLE gestoque_stock.cancellation_release_authorizations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.cancellation_release_authorizations
  FROM PUBLIC, gestoque_app, anon, authenticated;
CREATE TRIGGER immutable_cancellation_release_authorization
BEFORE UPDATE OR DELETE ON gestoque_stock.cancellation_release_authorizations
FOR EACH ROW EXECUTE FUNCTION gestoque_stock.prevent_reservation_context_change();

COMMIT;
