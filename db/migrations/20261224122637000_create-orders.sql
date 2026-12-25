-- Up Migration
-- Только самовывоз (D-09): без места покупателю некуда ехать.
ALTER TABLE sellers ADD COLUMN pickup_place text NOT NULL
  CHECK (char_length(pickup_place) BETWEEN 1 AND 200);

-- Корзина ничего не резервирует, цена всегда берётся из products.
CREATE TABLE cart_items (
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  quantity numeric(10, 1) NOT NULL CHECK (quantity > 0),
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);
CREATE INDEX cart_items_product_idx ON cart_items (product_id);

CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number bigint GENERATED ALWAYS AS IDENTITY (START WITH 1001) UNIQUE,
  customer_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  -- Повтор того же нажатия возвращает уже созданный заказ.
  idempotency_key uuid NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  total numeric(18, 2) NOT NULL CHECK (total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, idempotency_key)
);
CREATE INDEX orders_customer_idx ON orders (customer_id, created_at DESC);

CREATE TABLE seller_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES sellers (id) ON DELETE RESTRICT,
  shop_name text NOT NULL,
  region_name text NOT NULL,
  pickup_place text NOT NULL,
  status text NOT NULL DEFAULT 'pending_confirmation' CHECK (status IN (
    'pending_confirmation', 'accepted', 'preparing', 'ready_for_pickup',
    'completed', 'rejected', 'cancelled'
  )),
  total numeric(18, 2) NOT NULL CHECK (total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, seller_id)
);
CREATE INDEX seller_orders_seller_idx ON seller_orders (seller_id, created_at DESC);
CREATE TRIGGER seller_orders_set_updated_at BEFORE UPDATE ON seller_orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Название, цена и единица — копии на момент заказа.
CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_order_id uuid NOT NULL REFERENCES seller_orders (id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  name text NOT NULL,
  unit text NOT NULL CHECK (unit IN ('kg', 'pcs')),
  price numeric(10, 2) NOT NULL CHECK (price > 0),
  quantity numeric(10, 1) NOT NULL CHECK (quantity > 0),
  amount numeric(16, 2) NOT NULL CHECK (amount = round(price * quantity, 2)),
  UNIQUE (seller_order_id, product_id)
);
CREATE INDEX order_items_product_idx ON order_items (product_id);

-- Down Migration
DROP TABLE order_items;
DROP TABLE seller_orders;
DROP TABLE orders;
DROP TABLE cart_items;
ALTER TABLE sellers DROP COLUMN pickup_place;
