<div align="center">

# AgroMarket
### Цифровая торговая площадка сельскохозяйственной продукции Кыргызстана

Единое пространство для фермеров, производителей и покупателей.

</div>

---

## О проекте
AgroMarket — Full-Stack multi-vendor marketplace для Кыргызской Республики. Платформа объединяет независимых продавцов сельскохозяйственной продукции и покупателей. Продавцы управляют товарами, ценами, остатками и заказами. Покупатели находят продукцию, формируют корзину, оформляют заказы и отслеживают выполнение.

**Статус:** проект находится на стадии подготовки и разработки. Описанные функции — целевой план, а не подтверждение готовой реализации. Сейчас готов только каркас: главная страница-заглушка, страница 404, цветовые токены и конфигурация.

## Продуктовая модель
| Роль | Возможности |
|---|---|
| Покупатель | Каталог, поиск, корзина, заказ, история и статусы |
| Продавец | Магазин, товары, цены, остатки, собственные заказы |
| Администратор | Модерация, пользователи, категории, заказы и контроль |

Один checkout может включать товары нескольких продавцов. Общий `Order` разделяется на `SellerOrder` для каждого продавца.

## Технологический стек
Это целевой стек. shadcn/ui и аутентификация ещё не подключены.

| Уровень | Технология |
|---|---|
| Framework | Next.js App Router |
| UI | React |
| Language | TypeScript |
| Styling | SCSS Modules + Tailwind CSS |
| UI primitives | shadcn/ui |
| Client data | Axios + TanStack Query |
| Database | Neon PostgreSQL |
| Data access | SQL |
| Deployment | Vercel |
| Architecture | Modular Monolith |

Версии фиксируются в `package.json` и lockfile. Driver/runtime configuration выбирается после проверки фактического deployment setup.

## Архитектура
```mermaid
flowchart TD
  A[Next.js App Router] --> B[Storefront]
  A --> C[Customer Area]
  A --> D[Seller Area]
  A --> E[Admin Area]
  B --> F[Business Modules]
  C --> F
  D --> F
  E --> F
  F --> G[Services / Use Cases]
  G --> H[Repositories / SQL]
  H --> I[(Neon PostgreSQL)]
```
Основные модули: `auth`, `users`, `sellers`, `catalog`, `products`, `categories`, `cart`, `favorites`, `orders`, `delivery`, `reviews`, `notifications`, `admin`. Полные правила — в [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Ключевые принципы
1. Server Components по умолчанию.
2. Бизнес-логика принадлежит модулям.
3. Авторизация и ownership проверяются на сервере.
4. PostgreSQL и параметризованный SQL; без Prisma в первой версии.
5. Создание заказа и изменение остатков — транзакционные операции.
6. OrderItem сохраняет исторические snapshots.
7. Цены и суммы от клиента не являются доверенными.
8. Модульный монолит вместо микросервисов.

## Локальный запуск
Требования: Node.js 22.9 или новее, npm, Git, база Neon PostgreSQL.

```bash
git clone <repository-url>
cd agromarket
npm install
cp .env.example .env.local
npm run dev
```
Открой `http://localhost:3000`. Для входа, миграций и тестов заполни `.env.local` и `.env.test.local`. Письма при разработке не отправляются: ссылка печатается в терминале. Не коммить секреты. Витрина готовых компонентов — `http://localhost:3000/design`, только при `npm run dev`.

| Команда | Назначение |
|---|---|
| `npm run dev` | Локальная разработка |
| `npm run lint` | ESLint |
| `npm run typecheck` | Генерация типов маршрутов и проверка TypeScript |
| `npm test` | Unit-тесты (Vitest) |
| `npm run test:integration` | Тесты с базой из `.env.test.local` |
| `npm run db:create -- имя` | Создать файл SQL-миграции |
| `npm run admin:grant -- email` | Назначить администратора в базе из `.env.local` |
| `npm run db:migrate` | Применить миграции к базе из `.env.local` |
| `npm run db:seed` | Добавить демо-магазины и товары (повторный запуск безопасен) |
| `npm run build` | Production-сборка |

## Environment variables
`.env.example` содержит только безопасные placeholders. Сейчас в нём адреса базы (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`), настройки входа (`BETTER_AUTH_*`) и ключи `GOOGLE_*`. Позже добавятся object storage и email/SMS provider: каждая переменная — вместе с кодом, который её читает.

## Database workflow
SQL migrations находятся в `db/migrations/`. Миграции последовательные; применённые миграции не переписываются; destructive changes требуют review и согласования; seed data отделены от production data.

## Security and quality
Проверять TypeScript, доступные lint/test/build scripts, server/client boundaries, authorization/ownership, SQL parameterization, транзакции и итоговый diff. Особенно важны тесты изоляции продавцов, конкурентного обновления остатков и разделения заказов.

## Roadmap
Подробные шаги и текущее состояние — в [`plan.md`](./plan.md).

- [ ] Утверждение открытых бизнес-правил.
- [ ] Next.js foundation и дизайн-система.
- [ ] Neon и SQL migrations.
- [ ] Authentication и roles.
- [ ] Seller application и moderation.
- [ ] Категории и управление товарами.
- [ ] Каталог, поиск и фильтры.
- [ ] Корзина и избранное.
- [ ] Multi-vendor checkout.
- [ ] Customer account.
- [ ] Seller dashboard.
- [ ] Admin dashboard.
- [ ] Delivery workflow.
- [ ] Integration/E2E tests.
- [ ] Security и performance review.
- [x] Production deployment: https://agromarket-gilt.vercel.app

## Документация
| Файл | Назначение |
|---|---|
| `ТЗ_AgroMarket.md` | Требования, роли и бизнес-правила |
| `plan.md` | План разработки по шагам |
| `ARCHITECTURE.md` | Архитектура и границы модулей |
| `AGENTS.md` | Общие правила AI-агентов |
| `CLAUDE.md` | Инструкции Claude Code |

## Открытые решения
Утверждён способ входа: Google — основной, email и пароль — запасной (D-01). Полный реестр с вариантами, последствиями и рекомендациями — в [`ТЗ_AgroMarket.md`](./ТЗ_AgroMarket.md), раздел 12 (D-01…D-25). Здесь список не дублируется. Не подменять эти решения предположениями разработчика.

## Принцип
AgroMarket должен быть понятным, безопасным и надёжным продуктом. Архитектура поддерживает реальную бизнес-логику, а не демонстрирует количество паттернов и абстракций.
