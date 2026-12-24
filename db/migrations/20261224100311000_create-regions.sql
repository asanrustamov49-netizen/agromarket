-- Up Migration
CREATE TABLE regions (
  code text PRIMARY KEY CHECK (code ~ '^KG-[A-Z]{1,2}$'),
  name text NOT NULL UNIQUE,
  sort_order smallint NOT NULL UNIQUE
);

COMMENT ON TABLE regions IS
  'Области и города республиканского значения. Коды — ISO 3166-2:KG';

INSERT INTO regions (code, name, sort_order) VALUES
  ('KG-GB', 'Бишкек', 1),
  ('KG-GO', 'Город Ош', 2),
  ('KG-B', 'Баткенская область', 3),
  ('KG-J', 'Джалал-Абадская область', 4),
  ('KG-Y', 'Иссык-Кульская область', 5),
  ('KG-N', 'Нарынская область', 6),
  ('KG-O', 'Ошская область', 7),
  ('KG-T', 'Таласская область', 8),
  ('KG-C', 'Чуйская область', 9);

-- Down Migration
DROP TABLE regions;
