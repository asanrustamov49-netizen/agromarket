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
│   │   └── globals.scss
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
└── README.md
```
Это ориентир, а не требование создавать пустые папки заранее.

## 3. Ответственность
- `app`: routes, layouts, route handlers, metadata и композиция страниц.
- `modules`: бизнес-модули и их специфичный UI.
- `components/ui`: общие UI primitives.
- `components/layout`: глобальный shell/navigation.
- `components/shared`: только реально общие компоненты.
- `lib`: техническая инфраструктура, не бизнес-свалка.
- `config`: конфигурация; `styles`: глобальные tokens; `db`: migrations и seeds.

Модули: `auth` — сессии; `users` — пользователи; `sellers` — магазин и заявки; `catalog` — публичная выдача; `products` — товар, цена, остатки; `categories`; `cart`; `favorites`; `orders` — Order/SellerOrder/OrderItem; `delivery`; `reviews` при утверждении; `notifications`; `admin`.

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
UI не обращается напрямую к БД. Client components не импортируют server-only код. Избегать циклических зависимостей. Для взаимодействия модулей использовать публичные интерфейсы/use cases.

## 5. Server/client
Server Components — default. Client Components — только для интерактивности, browser APIs или client state. DB и секреты — server-only. Не передавать клиенту лишние приватные поля. Не создавать API route только ради внутреннего вызова из Server Component. Axios и TanStack Query применять там, где нужен client-side request/cache, а не для каждого чтения.

## 6. База данных
Neon PostgreSQL, SQL migrations, параметризованные запросы, FK/constraints, точные numeric money values. Миграции последовательные; применённые не переписывать. Destructive migration — только после согласования и backup plan. Конкретный driver и способ подключения выбрать после проверки Next.js runtime и Neon configuration.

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

## 8. Inventory concurrency
Проверки остатка до транзакции недостаточно. В транзакции использовать row lock (`SELECT ... FOR UPDATE`) или atomic conditional update. Проверить актуальное количество, создать order records, обновить остатки и commit. При ошибке полный rollback. Отрицательные остатки запрещены. Политику резерва/списания и TTL утвердить до реализации.

## 9. API
Route handlers при необходимости используют `/api/v1`. Валидировать input, проверять session/role/ownership, возвращать предсказуемые response shapes и корректные HTTP status codes. Не раскрывать stack traces. Не доверять клиентским ценам, totals, ролям и владельцам. Server Components могут вызывать use cases напрямую.

## 10. Auth и security
Безопасное password hashing и session strategy. Проверка роли и ownership на сервере. Запрет self-assignment привилегированных ролей. Тесты IDOR. Секреты не попадают в client bundle и логи.

## 11. Uploads
Проверять формат, размер, количество и права доступа. Для production uploads выбрать object storage; не считать `public/` надёжным хранилищем пользовательских загрузок. До выбора storage использовать согласованные demo assets.

## 12. Testing
Unit — бизнес-правила и чистые функции. Integration — SQL, transactions, auth boundaries. E2E — регистрация, seller approval, товар, checkout, multi-vendor order, изоляция продавцов и admin moderation.

Обязательные сценарии: seller A не редактирует seller B product; seller A не читает seller B order; customer A не читает customer B order; concurrent purchase не создаёт отрицательный stock; checkout нескольких продавцов создаёт корректные дочерние заказы; rollback не оставляет частичные данные.

## 13. ADR и эволюция
ADR фиксировать для решений, влияющих на деньги, заказ, безопасность, хранение, внешние интеграции, границы модулей и deployment. Не создавать пустые слои, абстракции и папки заранее. Перед изменением границ модулей объяснить причину, последствия и план миграции.
