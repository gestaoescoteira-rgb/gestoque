BEGIN;
-- A reservation-specific context is mandatory for future protected transitions.
-- Legacy approvals remain preserved but cannot establish this binding.
CREATE TABLE gestoque_stock.reservation_authority_contexts (
  tenant_id text NOT NULL,
  operation_code text NOT NULL,
  operation_instance_id uuid NOT NULL,
  reservation_id text NOT NULL,
  line_id text NOT NULL,
  expected_status text NOT NULL CHECK (expected_status IN ('active','fulfilled','released','closed')),
  expected_event_sequence bigint NOT NULL CHECK (expected_event_sequence > 0),
  requested_quantity numeric NOT NULL CHECK (requested_quantity > 0 AND requested_quantity < 'Infinity'::numeric),
  PRIMARY KEY (tenant_id, operation_code, operation_instance_id),
  FOREIGN KEY (tenant_id, reservation_id, line_id)
    REFERENCES gestoque_stock.stock_reservation_lines (tenant_id, reservation_id, line_id),
  FOREIGN KEY (tenant_id, reservation_id, expected_event_sequence)
    REFERENCES gestoque_stock.stock_reservation_events (tenant_id, reservation_id, event_sequence)
);
ALTER TABLE gestoque_stock.reservation_authority_contexts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gestoque_stock.reservation_authority_contexts
  FROM PUBLIC, gestoque_app, anon, authenticated;
-- No authorization or mutation privileges are granted by this migration.
COMMIT;
