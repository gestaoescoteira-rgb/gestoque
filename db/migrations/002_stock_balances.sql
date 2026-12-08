BEGIN;

CREATE TABLE gestoque_stock.stock_balances (
  tenant_id text NOT NULL CHECK (btrim(tenant_id) <> ''),
  product_variant_id text NOT NULL CHECK (btrim(product_variant_id) <> ''),
  location_id text NOT NULL CHECK (btrim(location_id) <> ''),
  lot_id text NOT NULL DEFAULT '',
  physical_quantity numeric(20,0) NOT NULL CHECK (physical_quantity >= 0),
  reserved_quantity numeric(20,0) NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  updated_at timestamptz NOT NULL,
  CHECK (reserved_quantity <= physical_quantity),
  PRIMARY KEY (tenant_id, product_variant_id, location_id, lot_id)
);

CREATE TABLE gestoque_stock.stock_balance_events (
  tenant_id text NOT NULL,
  operation_id text NOT NULL CHECK (btrim(operation_id) <> ''),
  product_variant_id text NOT NULL,
  location_id text NOT NULL,
  lot_id text NOT NULL DEFAULT '',
  event_type text NOT NULL CHECK (event_type IN ('reserved', 'released', 'fulfilled', 'received', 'adjusted')),
  quantity numeric(20,0) NOT NULL CHECK (quantity > 0),
  correlation_id text NOT NULL,
  occurred_at timestamptz NOT NULL,
  PRIMARY KEY (tenant_id, operation_id),
  FOREIGN KEY (tenant_id, product_variant_id, location_id, lot_id)
    REFERENCES gestoque_stock.stock_balances
      (tenant_id, product_variant_id, location_id, lot_id)
);

REVOKE ALL ON gestoque_stock.stock_balances FROM PUBLIC;
REVOKE ALL ON gestoque_stock.stock_balance_events FROM PUBLIC;

ALTER TABLE gestoque_stock.stock_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoque_stock.stock_balance_events ENABLE ROW LEVEL SECURITY;

COMMIT;
