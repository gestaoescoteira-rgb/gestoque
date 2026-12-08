BEGIN;

CREATE SCHEMA gestoque_stock;
REVOKE ALL ON SCHEMA gestoque_stock FROM PUBLIC;

CREATE TABLE gestoque_stock.stock_reservations (
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  id text NOT NULL CHECK (btrim(id) <> ''),
  order_id text NOT NULL,
  request_operation_id text NOT NULL,
  correlation_id text NOT NULL,
  request_fingerprint text NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'fulfilled', 'released', 'closed')),
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, request_operation_id)
);

CREATE TABLE gestoque_stock.stock_reservation_lines (
  tenant_id text NOT NULL,
  reservation_id text NOT NULL,
  line_id text NOT NULL,
  product_variant_id text NOT NULL,
  location_id text,
  lot_id text,
  requested_quantity numeric NOT NULL CHECK (requested_quantity > 0 AND requested_quantity < 'Infinity'::numeric),
  allocated_quantity numeric NOT NULL CHECK (allocated_quantity >= 0 AND allocated_quantity <= requested_quantity),
  fulfilled_quantity numeric NOT NULL CHECK (fulfilled_quantity >= 0 AND fulfilled_quantity <= allocated_quantity),
  released_quantity numeric NOT NULL CHECK (released_quantity >= 0 AND released_quantity <= allocated_quantity),
  CHECK (fulfilled_quantity + released_quantity <= allocated_quantity),
  PRIMARY KEY (tenant_id, reservation_id, line_id),
  FOREIGN KEY (tenant_id, reservation_id)
    REFERENCES gestoque_stock.stock_reservations (tenant_id, id)
);

CREATE TABLE gestoque_stock.stock_reservation_events (
  tenant_id text NOT NULL,
  reservation_id text NOT NULL,
  operation_id text NOT NULL,
  event_sequence bigint NOT NULL CHECK (event_sequence > 0),
  correlation_id text NOT NULL,
  line_id text,
  event_type text NOT NULL CHECK (event_type IN ('reserved', 'fulfilled', 'released')),
  quantity numeric NOT NULL CHECK (quantity > 0 AND quantity < 'Infinity'::numeric),
  occurred_at timestamptz NOT NULL,
  CHECK ((event_type = 'reserved' AND line_id IS NULL) OR
         (event_type <> 'reserved' AND line_id IS NOT NULL)),
  PRIMARY KEY (tenant_id, operation_id),
  UNIQUE (tenant_id, reservation_id, event_sequence),
  FOREIGN KEY (tenant_id, reservation_id)
    REFERENCES gestoque_stock.stock_reservations (tenant_id, id),
  FOREIGN KEY (tenant_id, reservation_id, line_id)
    REFERENCES gestoque_stock.stock_reservation_lines (tenant_id, reservation_id, line_id)
);

REVOKE ALL ON ALL TABLES IN SCHEMA gestoque_stock FROM PUBLIC;

ALTER TABLE gestoque_stock.stock_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.stock_reservation_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.stock_reservation_events ENABLE ROW LEVEL SECURITY;

COMMIT;
