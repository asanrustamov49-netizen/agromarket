-- Up Migration
-- В каком качестве действовал человек: администратор может быть и покупателем.
ALTER TABLE seller_order_events
  ADD COLUMN by_admin boolean NOT NULL DEFAULT false;

ALTER TABLE sellers
  -- Пусто при suspended_at — магазин остановила система (D-27).
  ADD COLUMN suspended_by uuid REFERENCES users (id) ON DELETE RESTRICT,
  -- Администратор посмотрел и оставил магазин остановленным.
  ADD COLUMN suspension_reviewed_at timestamptz;

-- «Популярное» на главной выбирает администратор (D-23).
ALTER TABLE products ADD COLUMN featured_at timestamptz;
CREATE INDEX products_featured_idx ON products (featured_at)
  WHERE featured_at IS NOT NULL;

CREATE INDEX audit_log_created_idx ON audit_log (created_at DESC, id DESC);

-- Down Migration
DROP INDEX audit_log_created_idx;
ALTER TABLE products DROP COLUMN featured_at;
ALTER TABLE sellers DROP COLUMN suspended_by, DROP COLUMN suspension_reviewed_at;
ALTER TABLE seller_order_events DROP COLUMN by_admin;
