-- Up Migration
-- Пусто — минимального заказа нет. Шаг тот же, что у остатка (D-17).
ALTER TABLE products
  ADD COLUMN min_order numeric(10, 1) CHECK (min_order > 0),
  ADD CONSTRAINT products_min_order_step_check
    CHECK (mod(min_order, CASE unit WHEN 'kg' THEN 0.5 ELSE 1 END) = 0);

-- Down Migration
ALTER TABLE products DROP COLUMN min_order;
