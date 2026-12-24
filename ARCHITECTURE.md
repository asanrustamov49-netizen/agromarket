# AgroMarket — Architecture
**Стиль:** modular monolith · **Стек:** Next.js App Router, TypeScript, Neon PostgreSQL

## 1. Цели
Поддержать multi-vendor модель, строгую изоляцию продавцов и покупателей, целостность заказов и остатков. Архитектура должна быть понятна небольшой команде и развиваться без преждевременной сложности.

## 2. Структура проекта
```text
AgroMarket/
├── public/{images,icons}/
├── src/
│   ├── app/
│   │   ├── (storefront)/{catalog,categories,product,sellers,cart,checkout}/
│   │   ├── (auth)/{login,register,password-recovery}/
│   │   ├── (customer)/account/
│   │   ├── (seller)/seller/
│   │   ├── (admin)/admin/
│   │   ├── api/v1/
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── globals.css
│   ├── modules/{auth,users,sellers,catalog,products,categories,cart,favorites,orders,delivery,reviews,notifications,admin}/
│   ├── components/{ui,layout,shared}/
│   ├── lib/{db,auth,env,http,security,utils}/
│   ├── config/
│   └── styles/
├── db/{migrations,seeds}/
├── tests/{unit,integration,e2e}/
├── .env.example
├── AGENTS.md
├── CLAUDE.md
├── ARCHITECTURE.md
├── ТЗ_AgroMarket.md
├── plan.md
└── README.md
```
Это целевая структура, а не описание готового кода и не требование создавать пустые папки заранее. Сейчас из `src/app` реализованы только `layout.tsx`, `not-found.tsx`, `globals.css` и главная страница `(storefront)/page.tsx`.

Группы в скобках не попадают в URL: `(storefront)/catalog` открывается как `/catalog`. Главная страница находится в `(storefront)`, отдельная группа `(home)` не нужна. UI страниц лежит в своём модуле, папку `src/components/pages` не использовать.

Глобальный файл стилей — `globals.css`: в нём подключается Tailwind и объявляются цветовые токены. SCSS применяется в `*.module.scss` у компонентов.

## 3. Ответственность
- `app`: routes, layouts, route handlers, metadata и композиция страниц.
- `modules`: бизнес-модули и их специфичный UI.
- `components/ui`: общие UI primitives.
- `components/layout`: глобальный shell/navigation.
- `components/shared`: только реально общие компоненты.
- `lib`: техническая инфраструктура, не бизнес-свалка.
- `config`: конфигурация; `styles`: глобальные tokens; `db`: migrations и seeds.

Модули: `auth` — вход и сессии; `users` — пользователи, профили и адреса; `sellers` — магазин (открывается без одобрения); `catalog` — публичная выдача; `products` — товар, цена, остатки; `categories`; `cart`; `favorites`; `orders` — оформление заказа (checkout), Order/SellerOrder/OrderItem и их статусы; `delivery`; `reviews` при утверждении; `notifications`; `admin`.

Внутренние папки (`components`, `schemas`, `services`, `repositories`, `types`) добавлять по необходимости, не механически.

## 4. Направление зависимостей
```text
app pages / route handlers
          |
          v
module use cases / services
          |
          v
module repositories
          |
          v
database infrastructure
```
Эти границы проверяет ESLint (`eslint.config.mjs`). UI не обращается напрямую к БД. Client components не импортируют server-only код. Избегать циклических зависимостей. Для взаимодействия модулей использовать публичные интерфейсы/use cases.

Транзакцией оформления владеет `orders`. Остаток меняет только `products` через свой публичный интерфейс, работая в переданной транзакции. `catalog` только читает данные.

## 5. Server/client
Server Components — default. Client Components — только для интерактивности, browser APIs или client state. DB и секреты — server-only. Не передавать клиенту лишние приватные поля. Не создавать API route только ради внутреннего вызова из Server Component. Axios и TanStack Query применять там, где нужен client-side request/cache, а не для каждого чтения.

В `next.config.ts` включён `cacheComponents`: данные по умолчанию динамические, кеширование задаётся явно через `use cache`. Цены и остатки при оформлении читать из БД, а не из кеша; персональные данные не помещать в общий кеш.

## 6. База данных
Neon PostgreSQL, SQL migrations, параметризованные запросы, FK/constraints, точные numeric money values. Миграции последовательные; применённые не переписывать. Destructive migration — только после согласования и backup plan. Драйвер — `pg` с пулом (D-21 в ТЗ). Приложение подключается через `DATABASE_URL` (пул Neon), миграции — напрямую через `DATABASE_URL_UNPOOLED`.

Доступ к БД — только через `src/lib/db`: `getPool()` для одиночных запросов, `withTransaction()` для связанных изменений. Внутри транзакции все запросы идут через переданный `client`. `NUMERIC` приходит из драйвера строкой: не превращать деньги в `number`.

В БД каждая таблица со столбцом `updated_at` использует общий триггер `set_updated_at()`.

## 7. Multi-vendor order model
```text
Customer
  |
  v
Order
  +-- SellerOrder (Seller A) -- OrderItem
  |                         -- OrderItem
  +-- SellerOrder (Seller B) -- OrderItem
```
Инварианты:
- один Order принадлежит одному покупателю;
- один SellerOrder принадлежит одному продавцу и одному Order;
- OrderItem принадлежит SellerOrder;
- продавец видит только свои SellerOrders;
- покупатель видит только собственный Order;
- OrderItem хранит snapshots названия, цены, единиц и необходимых характеристик;
- сумма Order согласуется с суммами частей и утверждёнными компонентами доставки.

Переходы статусов и правила вычисления статуса Order предложены в ТЗ, раздел 5.9, и ждут утверждения.

## 8. Inventory concurrency
Проверки остатка до транзакции недостаточно. В транзакции использовать row lock (`SELECT ... FOR UPDATE`) или atomic conditional update. Проверить актуальное количество, создать order records, обновить остатки и commit. При ошибке полный rollback. Отрицательные остатки запрещены. Политику резерва/списания и TTL утвердить до реализации (D-04, D-05 в ТЗ).

## 9. API
Route handlers при необходимости используют `/api/v1`. Валидировать input, проверять session/role/ownership, возвращать предсказуемые response shapes и корректные HTTP status codes. Не раскрывать stack traces. Не доверять клиентским ценам, totals, ролям и владельцам. Server Components могут вызывать use cases напрямую.

## 10. Auth и security
Безопасное password hashing и session strategy. Проверка роли и ownership на сервере. Запрет self-assignment привилегированных ролей. Тесты IDOR. `proxy.ts` (прежнее название — middleware) не может быть единственным местом проверки: доступ проверяет каждая защищённая операция. Секреты не попадают в client bundle и логи.

Способ входа утверждён (D-01 в ТЗ): Google — основной, email и пароль — запасной. Оба способа ведут к одному `User` и одному типу сессии; способы входа хранятся отдельно от профиля, чтобы позже добавить SMS без переделки пользователей. Аккаунт Google определяется по `sub`. Модуль `auth` владеет входом и сессиями, телефон хранит `users`. Библиотека входа — Better Auth (D-25). Её таблицы создают наши миграции, а не её CLI. Роль в `users` — `customer` или `admin`; продавец определяется наличием магазина в `sellers`, потому что тот же аккаунт и покупает (D-02).

## 11. Uploads
Проверять формат, размер, количество и права доступа. Для production uploads выбрать object storage; не считать `public/` надёжным хранилищем пользовательских загрузок. До выбора storage использовать согласованные demo assets.

## 12. Testing
Unit-тесты работают на Vitest, лежат в `tests/unit` и повторяют структуру `src`. Integration лежат в `tests/integration`, работают с настоящей PostgreSQL и сами применяют миграции: локально — к ветке Neon `test`, на GitHub — к пустой базе в контейнере. E2E — с первым пользовательским сценарием. На GitHub все проверки запускает `.github/workflows/ci.yml`.

Unit — бизнес-правила и чистые функции. Integration — SQL, transactions, auth boundaries. E2E — регистрация, открытие магазина, товар, checkout, multi-vendor order, изоляция продавцов и автоматическая проверка товаров.

Критерии приёмки с номерами — в ТЗ, раздел 11. Обязательные сценарии: seller A не редактирует seller B product; seller A не читает seller B order; customer A не читает customer B order; concurrent purchase не создаёт отрицательный stock; checkout нескольких продавцов создаёт корректные дочерние заказы; rollback не оставляет частичные данные.

## 13. ADR и эволюция
ADR фиксировать для решений, влияющих на деньги, заказ, безопасность, хранение, внешние интеграции, границы модулей и deployment. Не создавать пустые слои, абстракции и папки заранее. Перед изменением границ модулей объяснить причину, последствия и план миграции.
