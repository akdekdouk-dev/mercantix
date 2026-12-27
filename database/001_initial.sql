-- Proposed Neon/PostgreSQL schema; not applied by this demo.
-- All money values are integer EUR cents excluding VAT. Real-mode writes are disabled in v0.1.
BEGIN;
CREATE TABLE products (
  id text PRIMARY KEY, name text NOT NULL, category text NOT NULL,
  sku text NOT NULL UNIQUE, gtin text UNIQUE
);
CREATE TABLE suppliers (
  id text PRIMARY KEY, name text NOT NULL, country_code char(2) NOT NULL,
  lead_days integer NOT NULL CHECK (lead_days >= 0)
);
CREATE TABLE sources (
  id text PRIMARY KEY, name text NOT NULL, source_kind text NOT NULL,
  terms_url text, is_demo boolean NOT NULL DEFAULT true,
  CHECK (is_demo)
);
CREATE TABLE wholesale_offers (
  id text PRIMARY KEY, product_id text NOT NULL REFERENCES products,
  supplier_id text NOT NULL REFERENCES suppliers, source_id text NOT NULL REFERENCES sources,
  observed_at timestamptz NOT NULL, unit_cost_cents integer NOT NULL CHECK (unit_cost_cents >= 0),
  inbound_cents integer NOT NULL CHECK (inbound_cents >= 0),
  minimum_quantity integer NOT NULL CHECK (minimum_quantity > 0),
  available_quantity integer NOT NULL CHECK (available_quantity >= 0),
  currency char(3) NOT NULL DEFAULT 'EUR' CHECK (currency = 'EUR')
);
CREATE INDEX offers_product_time ON wholesale_offers(product_id, observed_at DESC);
CREATE TABLE market_observations (
  id text PRIMARY KEY, product_id text NOT NULL REFERENCES products,
  source_id text NOT NULL REFERENCES sources,
  market_country char(2) NOT NULL, channel text NOT NULL,
  observed_at timestamptz NOT NULL, price_cents integer NOT NULL CHECK (price_cents >= 0),
  fee_bps integer NOT NULL CHECK (fee_bps BETWEEN 0 AND 10000),
  fulfillment_cents integer NOT NULL CHECK (fulfillment_cents >= 0),
  reserve_cents integer NOT NULL CHECK (reserve_cents >= 0),
  monthly_demand_estimate integer CHECK (monthly_demand_estimate >= 0),
  currency char(3) NOT NULL DEFAULT 'EUR' CHECK (currency = 'EUR')
);
CREATE INDEX market_product_geo_time ON market_observations(product_id, market_country, channel, observed_at DESC);
CREATE TABLE simulation_purchases (
  id text PRIMARY KEY, offer_id text NOT NULL REFERENCES wholesale_offers,
  market_id text NOT NULL REFERENCES market_observations,
  quantity integer NOT NULL CHECK (quantity > 0),
  landed_unit_cents integer NOT NULL CHECK (landed_unit_cents >= 0),
  status text NOT NULL CHECK (status IN ('planned','received')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE simulation_sales (
  id text PRIMARY KEY, purchase_id text NOT NULL REFERENCES simulation_purchases,
  quantity integer NOT NULL CHECK (quantity > 0),
  revenue_cents bigint NOT NULL CHECK (revenue_cents >= 0),
  profit_cents bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- A future server transaction must lock the relevant offer and purchase rows,
-- enforce same product, MOQ/capacity, received status and remaining stock before writes.
COMMIT;
