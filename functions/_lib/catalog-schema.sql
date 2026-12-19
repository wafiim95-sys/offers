CREATE TABLE IF NOT EXISTS owner_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price_halalas INTEGER NOT NULL CHECK (price_halalas BETWEEN 1 AND 9999999),
  description TEXT NOT NULL,
  photo_count INTEGER NOT NULL CHECK (photo_count BETWEEN 1 AND 3),
  published_at INTEGER NOT NULL,
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0,1))
);
CREATE INDEX IF NOT EXISTS owner_catalog_visible ON owner_products(visible,published_at DESC);
CREATE TABLE IF NOT EXISTS owner_product_photos (
  product_id TEXT NOT NULL REFERENCES owner_products(id),
  position INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  content BLOB NOT NULL,
  PRIMARY KEY(product_id,position)
);
CREATE TABLE IF NOT EXISTS owner_login_limits (
  bucket TEXT NOT NULL,
  window INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  PRIMARY KEY(bucket, window)
);
CREATE TABLE IF NOT EXISTS owner_product_archive (
  product_id TEXT PRIMARY KEY REFERENCES owner_products(id),
  was_visible INTEGER NOT NULL CHECK (was_visible IN (0,1))
);
