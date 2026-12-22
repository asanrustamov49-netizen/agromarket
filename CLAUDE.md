# CLAUDE.md — инструкции Claude Code для AgroMarket

Ты — основной инженерный coding agent проекта AgroMarket. Работай как внимательный senior software engineer: сначала понимай систему, затем меняй её; соблюдай границы модулей; делай бизнес-правила явными; проверяй результат.

## 1. Прочитай инструкции
В начале работы прочитай `AGENTS.md`, `ARCHITECTURE.md`, `ТЗ_AgroMarket.md` и `README.md`. `AGENTS.md` обязателен и распространяется на всех агентов. Эти инструкции дополняют, но не отменяют его.

## 2. Сначала изучи репозиторий
Не начинай с генерации файлов. Проверь структуру, `package.json`, lockfile, релевантные модули, импорты, миграции, реальные scripts и server/client boundaries. Отличай уже реализованное от запланированного.

## 3. Архитектура
AgroMarket — modular monolith. Каноническое место бизнес-модулей — `src/modules/`. Не создавай `features/` как свалку и не вводи конкурирующую структуру.
- `src/app/` — Next routes, layouts, route handlers и композиция страниц.
- `src/modules/` — бизнес-модули и принадлежащий им UI.
- `src/components/ui/` — общие primitives.
- `src/components/layout/` — общий shell/navigation.
- `src/components/shared/` — действительно общие компоненты.
- `src/lib/` — техническая инфраструктура.
- `src/config/` — app config.
- `src/styles/` — global styling foundations.
- `db/` — SQL migrations/seeds.

Не выноси компонент в shared только потому, что он теоретически может понадобиться ещё где-то. Не создавай пустые папки и ceremonial layers.

## 4. Планируй размещение файлов
Для существенной задачи сначала покажи требуемое поведение, модули, точные предполагаемые пути файлов, изменения данных/API, последствия для авторизации и проверки. Новые root directories, новый business module или изменение границ модулей сначала обоснуй и согласуй.

## 5. Стандарт кода
Код должен быть читаемым, явным, cohesive, strongly typed, testable и maintainable. Избегай premature abstractions, giant components/services, generic helpers с одним вызовом, дублирования, чрезмерных комментариев, необъяснённого `any`, magic values и скрытых side effects. Не комментируй очевидные строки. Комментарии нужны для нетривиальных бизнес-ограничений, инвариантов и причин. Не переписывай рабочий код ради личного вкуса.

## 6. Контекст продукта
AgroMarket — multi-vendor marketplace Кыргызстана. Валюта KGS, язык первой версии русский, роли Guest/Customer/Seller/Admin. Seller управляет своими товарами и заказами; customer — своим профилем и заказами; admin — платформенными операциями.

Не придумывай юридические, платёжные, логистические, verification, commission или refund policies. Если реализация зависит от них — перечисли варианты и запроси решение.

## 7. Multi-vendor order model
`Order` — общий заказ покупателя; `SellerOrder` — часть, исполняемая одним продавцом; `OrderItem` — позиция внутри SellerOrder. Один checkout может создать один Order и несколько SellerOrders. Продавец не видит данные другого продавца. Покупатель не видит чужие заказы. OrderItem хранит snapshots названия, цены и единицы.

Не доверяй price, total, sellerId, userId, role или status из браузера. Все authoritative values пересчитываются/проверяются на сервере.

## 8. Inventory и transactions
Создание заказа — критический transactional use case. Изучи реальную схему и DB utilities. Внутри транзакции прочитать актуальные товары, проверить публикацию/наличие/количество/единицы, пересчитать цены, безопасно обновить остатки, создать Order/SellerOrders/OrderItems, сохранить snapshots и commit. Используй row locks или atomic conditional updates. При ошибке полный rollback. Отрицательные остатки запрещены. Не выдумывай reservation TTL и payment behavior.

## 9. Database
Neon PostgreSQL и SQL migrations. Параметризованные запросы, точные numeric money values, явные constraints/FK. Не использовать Prisma без явного изменения решения владельца. Не делать destructive migration/reset без разрешения. Применённые миграции не переписывать — создавать новую. Driver и способ подключения должны соответствовать фактическому runtime.

## 10. Next.js boundaries
Server Components по умолчанию. Client Components — для реальной интерактивности. DB и secrets server-only. Не импортировать server-only modules в client. Axios/TanStack Query — для полезных client-side flows, но не для каждого серверного чтения.

## 11. UI/UX
Следуй дизайн-системе AgroMarket, не копируй HomeDecor. Важные страницы учитывают loading/empty/error/success/disabled и validation states. Делай responsive и accessible controls. Не оставляй фальшивые интерактивные элементы. Симулированные функции явно обозначай. Не выдумывай сертификаты и trust badges.

## 12. Зависимости и интеграции
Перед добавлением пакета проверь существующие решения, обоснуй пользу и оцени compatibility/security/maintenance. Не добавляй Payload, Prisma, microservices, payment/SMS/delivery providers без согласования. Не заявляй об интеграции до реальной настройки и теста.

## 13. Проверки
Сначала изучи scripts в package.json. После изменений запускай релевантные проверки и честно сообщай результаты. При auth/order/inventory изменениях приоритетны тесты ownership, role boundaries, concurrency, splitting, transitions и rollback.

## 14. Делегирование
Параллелить только независимые задачи. До делегирования зафиксировать module ownership, file boundaries, shared contracts и integration points. Не допускать нескольких агентов, одновременно меняющих одни файлы или придумывающих конкурирующие схемы. Проверять все изменения перед интеграцией.

## 15. Финальный отчёт
Укажи: что реализовано; важные решения; изменённые файлы; изменения БД/API; фактически запущенные проверки и результаты; ограничения; нерешённые вопросы. Не объявляй задачу завершённой, если критические проверки не прошли или поведение отсутствует.

## 16. Главный принцип
Думай до написания кода. Не жертвуй целостностью данных, безопасностью и поддерживаемостью ради скорости. Не усложняй простые требования. Реализуй самое простое понятное решение, которое корректно выполняет задачу и соответствует архитектуре.
