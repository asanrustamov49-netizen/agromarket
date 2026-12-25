-- Up Migration
-- Пусто — действие выполнила система (автоотмена, D-05).
ALTER TABLE seller_order_events ALTER COLUMN actor_id DROP NOT NULL;
CREATE INDEX seller_orders_waiting_idx ON seller_orders (created_at)
  WHERE status = 'pending_confirmation';

-- Заказы без ответа подряд. Ответ продавца обнуляет счёт (D-27).
ALTER TABLE sellers
  ADD COLUMN missed_orders integer NOT NULL DEFAULT 0 CHECK (missed_orders >= 0),
  ADD COLUMN suspended_at timestamptz,
  -- За демо-магазинами никто не следит, поэтому их не приостанавливаем.
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

-- Отдельно от паузы продавца: снять скрытие по жалобам он не может.
ALTER TABLE products ADD COLUMN hidden_at timestamptz;

CREATE TABLE product_complaints (
  product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Рассмотренная жалоба больше не считается.
  resolved_at timestamptz,
  PRIMARY KEY (product_id, user_id)
);

-- Журнал только пополняется. Пустой actor_id — система.
CREATE TABLE audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id uuid REFERENCES users (id) ON DELETE RESTRICT,
  action text NOT NULL,
  subject_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_subject_idx ON audit_log (subject_id, created_at DESC);

-- Down Migration
DROP TABLE audit_log;
DROP TABLE product_complaints;
ALTER TABLE products DROP COLUMN hidden_at;
ALTER TABLE sellers DROP COLUMN missed_orders, DROP COLUMN suspended_at,
  DROP COLUMN is_demo;
DROP INDEX seller_orders_waiting_idx;
ALTER TABLE seller_order_events ALTER COLUMN actor_id SET NOT NULL;
