-- Up Migration
-- Фото продавцов лежат в базе: внешнее хранилище для портфолио не нужно (D-20).
CREATE TABLE product_photos (
  key text PRIMARY KEY CHECK (key ~ '^[0-9a-f-]{36}\.jpg$'),
  bytes bytea NOT NULL CHECK (octet_length(bytes) <= 1572864),
  created_at timestamptz NOT NULL DEFAULT now()
);
-- JPEG уже сжат: повторное сжатие только тратит время.
ALTER TABLE product_photos ALTER COLUMN bytes SET STORAGE EXTERNAL;

-- Down Migration
DROP TABLE product_photos;
