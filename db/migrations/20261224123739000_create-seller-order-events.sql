-- Up Migration
-- Кто, когда и почему изменил статус части заказа. Записи не меняются.
CREATE TABLE seller_order_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  seller_order_id uuid NOT NULL REFERENCES seller_orders (id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  from_status text NOT NULL,
  to_status text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (to_status <> 'rejected' OR reason IS NOT NULL)
);
CREATE INDEX seller_order_events_order_idx ON seller_order_events (seller_order_id);

-- Down Migration
DROP TABLE seller_order_events;
