-- Up Migration
-- Название, категория и единица копируются из шаблона: его правка не меняет товары.
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES sellers (id) ON DELETE RESTRICT,
  category_slug text NOT NULL REFERENCES categories (slug) ON UPDATE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 60),
  description text CHECK (char_length(description) <= 1000),
  photo_key text NOT NULL,
  unit text NOT NULL CHECK (unit IN ('kg', 'pcs')),
  price numeric(10, 2) NOT NULL CHECK (price > 0),
  stock numeric(10, 1) NOT NULL CHECK (stock >= 0),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'paused')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Шаг количества (D-17): вес — по 0,5 кг, штуки — только целые.
  CHECK (mod(stock, CASE unit WHEN 'kg' THEN 0.5 ELSE 1 END) = 0)
);

CREATE UNIQUE INDEX products_seller_name_key ON products (seller_id, lower(name));
CREATE INDEX products_catalog_idx ON products (category_slug, created_at DESC)
  WHERE status = 'published';

CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Down Migration
DROP TABLE products;
