-- AgroVault local PostgreSQL schema; execute with psql -f backend/schema.sql
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('WAREHOUSE','BUYER')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS warehouse_receipts (
  id BIGSERIAL PRIMARY KEY,
  receipt_code VARCHAR(30) NOT NULL UNIQUE,
  farmer_name VARCHAR(120) NOT NULL,
  commodity_name VARCHAR(100) NOT NULL CHECK (commodity_name IN ('Yellow Maize','Soybeans','Paddy Rice')),
  gross_weight_kg NUMERIC(14,2) NOT NULL CHECK (gross_weight_kg > 0),
  tare_weight_kg NUMERIC(14,2) NOT NULL CHECK (tare_weight_kg >= 0),
  weight_tons NUMERIC(14,5) NOT NULL CHECK (weight_tons > 0),
  available_tons NUMERIC(14,5) NOT NULL CHECK (available_tons >= 0),
  moisture_percent NUMERIC(5,2) NOT NULL CHECK (moisture_percent BETWEEN 0 AND 100),
  foreign_matter_percent NUMERIC(5,2) NOT NULL CHECK (foreign_matter_percent BETWEEN 0 AND 100),
  grade VARCHAR(10) NOT NULL CHECK (grade IN ('GRADE_A','GRADE_B')),
  storage_bin VARCHAR(40) NOT NULL,
  price_per_ton NUMERIC(14,2) CHECK (price_per_ton > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'UNLISTED' CHECK (status IN ('UNLISTED','AVAILABLE','SOLD')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (tare_weight_kg < gross_weight_kg),
  CHECK (available_tons <= weight_tons),
  CHECK (status <> 'AVAILABLE' OR price_per_ton IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS grain_sales (
  id BIGSERIAL PRIMARY KEY,
  receipt_id BIGINT NOT NULL REFERENCES warehouse_receipts(id),
  buyer_id BIGINT NOT NULL REFERENCES users(id),
  quantity_bought_tons NUMERIC(14,2) NOT NULL CHECK (quantity_bought_tons > 0),
  total_price NUMERIC(18,2) NOT NULL CHECK (total_price > 0),
  purchased_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS grain_sales_buyer_date ON grain_sales(buyer_id,purchased_at DESC);
CREATE INDEX IF NOT EXISTS warehouse_receipts_status ON warehouse_receipts(status);
