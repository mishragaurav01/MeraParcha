-- Neon PostgreSQL Schema for MeraParcha
CREATE TABLE IF NOT EXISTS shops (
  id UUID PRIMARY KEY,
  shop_code TEXT UNIQUE NOT NULL,
  pin_hash TEXT NOT NULL,
  shop_name TEXT NOT NULL,
  owner_name TEXT,
  upi_id TEXT,
  language TEXT NOT NULL DEFAULT 'hi',
  printer_size TEXT NOT NULL DEFAULT '58mm',
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parchis (
  id UUID PRIMARY KEY,
  shop_code TEXT NOT NULL REFERENCES shops(shop_code) ON DELETE CASCADE,
  bill_number INTEGER NOT NULL,
  bill_date DATE NOT NULL,
  customer_name TEXT,
  customer_phone TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_amount INTEGER NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'paid_cash',
  is_held BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parchis_shop_date ON parchis(shop_code, bill_date);

CREATE TABLE IF NOT EXISTS saved_items (
  id UUID PRIMARY KEY,
  shop_code TEXT NOT NULL REFERENCES shops(shop_code) ON DELETE CASCADE,
  name TEXT NOT NULL,
  default_qty TEXT NOT NULL DEFAULT '1',
  last_rate INTEGER NOT NULL,
  usage_count INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_saved_items_shop ON saved_items(shop_code, usage_count DESC);
