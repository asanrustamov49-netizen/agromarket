-- Up Migration
CREATE TABLE categories (
  slug text PRIMARY KEY CHECK (slug ~ '^[a-z]+(-[a-z]+)*$'),
  name text NOT NULL UNIQUE,
  is_open boolean NOT NULL,
  sort_order smallint NOT NULL UNIQUE
);

COMMENT ON COLUMN categories.is_open IS
  'Закрытые категории ждут консультации юриста (D-18): товаров в них быть не может';

INSERT INTO categories (slug, name, is_open, sort_order) VALUES
  ('vegetables', 'Овощи', true, 1),
  ('fruits', 'Фрукты и ягоды', true, 2),
  ('grains', 'Зерновые и бобовые', true, 3),
  ('nuts', 'Орехи и сухофрукты', true, 4),
  ('honey', 'Мёд', true, 5),
  ('dairy', 'Молочная продукция', false, 6),
  ('meat', 'Мясо и птица', false, 7),
  ('eggs', 'Яйца', false, 8),
  ('seeds', 'Семена и посадочный материал', false, 9),
  ('other', 'Другое', true, 10);

-- Шаблон заполняет за продавца название, категорию и единицу (D-11).
CREATE TABLE product_templates (
  name text PRIMARY KEY,
  category_slug text NOT NULL REFERENCES categories (slug) ON UPDATE CASCADE,
  unit text NOT NULL DEFAULT 'kg' CHECK (unit IN ('kg', 'pcs'))
);

CREATE INDEX product_templates_category_idx ON product_templates (category_slug);

INSERT INTO product_templates (name, category_slug)
SELECT unnest(names), slug
FROM (VALUES
  ('vegetables', ARRAY['Картофель', 'Помидоры', 'Огурцы', 'Морковь',
    'Лук репчатый', 'Капуста', 'Свёкла', 'Перец болгарский', 'Баклажаны',
    'Кабачки', 'Чеснок', 'Тыква']),
  ('fruits', ARRAY['Яблоки', 'Груши', 'Абрикосы', 'Персики', 'Сливы',
    'Черешня', 'Вишня', 'Виноград', 'Арбузы', 'Дыни', 'Клубника', 'Малина',
    'Смородина']),
  ('grains', ARRAY['Пшеница', 'Ячмень', 'Кукуруза', 'Рис', 'Фасоль', 'Горох']),
  ('nuts', ARRAY['Грецкие орехи', 'Миндаль', 'Фисташки', 'Курага', 'Изюм',
    'Чернослив']),
  ('honey', ARRAY['Мёд'])
) AS source (slug, names);

-- Down Migration
DROP TABLE product_templates;
DROP TABLE categories;
