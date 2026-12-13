-- ==========================================================================
-- MONSOON — schema.sql
-- ==========================================================================

DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS product_sizes CASCADE;
DROP TABLE IF EXISTS product_colors CASCADE;
DROP TABLE IF EXISTS product_images CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

CREATE TABLE categories (
  id          TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  price_lkr   INTEGER NOT NULL CHECK (price_lkr > 0),
  short_desc  TEXT NOT NULL,
  description TEXT NOT NULL,
  specs       JSONB NOT NULL DEFAULT '{}'::jsonb,
  badge       TEXT,
  featured    BOOLEAN NOT NULL DEFAULT false,
  created_at  DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE product_images (
  id          SERIAL PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  src         TEXT NOT NULL,
  alt         TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_product_images_product ON product_images (product_id);

CREATE TABLE product_colors (
  id          SERIAL PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  hex         TEXT NOT NULL CHECK (hex ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  UNIQUE (product_id, name)
);
CREATE INDEX idx_product_colors_product ON product_colors (product_id);

CREATE TABLE product_sizes (
  id          SERIAL PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label       TEXT NOT NULL,
  in_stock    BOOLEAN NOT NULL DEFAULT true,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  UNIQUE (product_id, label)
);
CREATE INDEX idx_product_sizes_product ON product_sizes (product_id);

CREATE TABLE reviews (
  id          SERIAL PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author      TEXT NOT NULL,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_reviews_product ON reviews (product_id);

CREATE TABLE contact_messages (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  message     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);