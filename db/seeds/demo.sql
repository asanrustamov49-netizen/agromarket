-- Демо-данные для портфолио: вымышленные магазины и товары.
-- Повторный запуск ничего не дублирует. У владельцев нет пароля и телефона:
-- войти под ними нельзя, позвонить некуда.
-- Фото — номера снимков на Unsplash, см. src/modules/products/photo-url.ts.
CREATE TEMP TABLE demo_shops (n int, name text, region text, place text) ON COMMIT DROP;
INSERT INTO demo_shops VALUES
  (1, 'Сад Айгуль', 'KG-Y', 'Село Бостери, въезд в сад'),
  (2, 'Поле Азамата', 'KG-C', 'Село Сокулук, склад у трассы'),
  (3, 'Узгенский двор', 'KG-O', 'Город Узген, центральный рынок'),
  (4, 'Арсланбоб', 'KG-J', 'Село Арсланбоб, у мельницы'),
  (5, 'Таласская земля', 'KG-T', 'Город Талас, западный рынок'),
  (6, 'Баткенский абрикос', 'KG-B', 'Город Баткен, рынок, ряд 2');

INSERT INTO users (name, email)
SELECT 'Демо-продавец', 'demo-shop-' || n || '@agromarket.example' FROM demo_shops
ON CONFLICT (email) DO NOTHING;

INSERT INTO sellers (user_id, name, region_code, pickup_place, is_demo)
SELECT users.id, shop.name, region, place, true
FROM demo_shops AS shop
JOIN users ON email = 'demo-shop-' || n || '@agromarket.example'
ON CONFLICT (user_id) DO UPDATE SET is_demo = true;

INSERT INTO products (seller_id, category_slug, name, description, photo_key,
  unit, price, stock, min_order, created_at)
SELECT sellers.id, item.category, item.name, item.description, item.photo,
  item.unit, item.price, item.stock, item.min_order,
  now() - item.age * interval '7 hours'
FROM (VALUES
  (1, 'fruits', 'Яблоки', 'Сладкие, с плотной мякотью. Собраны вручную, хранятся в прохладном погребе.', '1602036907566-4070390a1075', 'kg', 80, 420, NULL::numeric, 1),
  (4, 'nuts', 'Грецкие орехи, очищенные', 'Светлое ядро этого урожая, половинки и четвертинки.', '1524593656068-fbac72624bb0', 'kg', 620, 45, NULL, 2),
  (2, 'vegetables', 'Морковь', 'Молодая, с ботвой. Моем перед выдачей.', '1598170845058-32b9d6a5da37', 'kg', 40, 380, NULL, 3),
  (1, 'honey', 'Мёд горный, банка 1 кг', 'Разнотравье с летних пастбищ. Не нагреваем.', '1587049352851-8d4e89133924', 'pcs', 650, 34, NULL, 4),
  (6, 'fruits', 'Абрикосы', 'Крупные и мягкие, хороши для варенья и сушки.', '1592681814168-6df0fa93161b', 'kg', 110, 150, 2, 5),
  (3, 'grains', 'Рис', 'Длинное зерно для плова, перебран.', '1586201375761-83865001e31c', 'kg', 180, 640, 5, 6),
  (2, 'vegetables', 'Помидоры', 'Спелые, на ветке. Подходят для салата и засолки.', '1582284540020-8acbe03f4924', 'kg', 120, 260, NULL, 7),
  (5, 'grains', 'Нут', 'Крупный, быстро разваривается.', '1515543904379-3d757afe72e4', 'kg', 140, 310, NULL, 8),
  (2, 'vegetables', 'Огурцы', 'Хрустящие, без горечи.', '1449300079323-02e209d9d3a6', 'kg', 90, 175, NULL, 9),
  (1, 'fruits', 'Клубника', 'Собираем утром в день выдачи.', '1464965911861-746a04b4bca6', 'kg', 250, 28, NULL, 10),
  (6, 'nuts', 'Миндаль', 'Цельный, несолёный, не жареный.', '1508061253366-f7da158b6d46', 'kg', 780, 52, NULL, 11),
  (5, 'vegetables', 'Капуста белокочанная', 'Плотные кочаны по 2–3 кг.', '1594282486552-05b4d80fbb9f', 'kg', 25, 900, 5, 12),
  (2, 'vegetables', 'Картофель', 'Рассыпчатый, для пюре и жарки.', '1518977676601-b53f82aba655', 'kg', 35, 1200, 5, 13),
  (4, 'honey', 'Мёд тёмный, банка 1 кг', 'Густой, с ореховым вкусом.', '1558642452-9d2a7deb7f62', 'pcs', 720, 19, NULL, 14),
  (3, 'fruits', 'Виноград', 'Чёрный столовый сорт, сладкий.', '1537640538966-79f369143f8f', 'kg', 150, 210, NULL, 15),
  (5, 'vegetables', 'Лук красный', 'Сухой, хорошо хранится до весны.', '1618512496248-a07fe83aa8cb', 'kg', 45, 540, NULL, 16),
  (4, 'other', 'Ящик овощей с грядки', 'Морковь, лук-порей и зелень. Около 5 кг, состав меняется по сезону.', '1471193945509-9ad0617afabf', 'pcs', 480, 12, NULL, 17),
  (3, 'vegetables', 'Чеснок', 'Крупные зубчики, острый.', '1540148426945-6cf22a6b2383', 'kg', 220, 95, NULL, 18),
  (1, 'fruits', 'Груши', 'Сочные, дозревают за пару дней дома.', '1514756331096-242fdeb70d4a', 'kg', 130, 140, NULL, 19),
  (5, 'grains', 'Пшеница', 'Чистое зерно на муку и для проращивания.', '1574323347407-f5e1ad6d020b', 'kg', 32, 1500, 10, 20),
  (6, 'vegetables', 'Тыква', 'Сладкая, для каши и самсы. Вес одной — 4–6 кг.', '1506917728037-b6af01a7d403', 'kg', 30, 320, NULL, 21),
  (4, 'vegetables', 'Кукуруза в початках', 'Молочной спелости, варится 15 минут.', '1551754655-cd27e38d2076', 'pcs', 20, 400, NULL, 22),
  (3, 'vegetables', 'Свёкла', 'С ботвой, для борща и салатов.', '1593105544559-ecb03bf76f82', 'kg', 35, 280, NULL, 23),
  (6, 'fruits', 'Арбузы', 'Сезон закончился, ждём новый урожай.', '1587049352846-4a222e784d38', 'kg', 25, 0, NULL, 24)
) AS item (shop, category, name, description, photo, unit, price, stock, min_order, age)
JOIN users ON email = 'demo-shop-' || item.shop || '@agromarket.example'
JOIN sellers ON sellers.user_id = users.id
ON CONFLICT (seller_id, lower(name)) DO NOTHING;

-- Начальный выбор для «Популярного». Если администратор уже выбрал своё, не трогаем.
UPDATE products SET featured_at = now()
FROM sellers
WHERE sellers.id = seller_id AND is_demo
  AND products.name IN ('Клубника', 'Виноград', 'Тыква', 'Чеснок')
  AND NOT EXISTS (SELECT 1 FROM products WHERE featured_at IS NOT NULL);
