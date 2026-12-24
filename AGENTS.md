<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Правила проекта AgroMarket

Обязательны для всех AI-агентов. Блоки `nextjs-agent-*` выше ведёт Next.js, их не редактировать.

## Что читать
- `ТЗ_AgroMarket.md` — требования и реестр открытых решений; главный источник по бизнес-правилам.
- `plan.md` — порядок работ. Идти по шагам, отмечать только проверенное.
- `ARCHITECTURE.md` — границы модулей, данные, безопасность.
- `README.md` — запуск и команды.

## Что можно реализовывать
- Требования ТЗ без пометки действуют. Пункты **[П]** и открытые решения **D-xx** (ТЗ, 12.2) не реализовывать, пока их не утвердил владелец.
- Не придумывать правила оплаты, комиссии, доставки, возвратов, проверки продавцов и юридические условия. Показать варианты и спросить.
- Не выдавать запланированное за готовое.

- Стиль утверждён: ТЗ, раздел 8. Детали улучшать можно; палитру, шрифт и устройство экранов менять только с согласия владельца. Новые крупные экраны сначала показывать макетом.

## Обязательные ограничения
- Бизнес-логика — в `src/modules/`; страницы в `src/app/` только собирают её. Пустые папки и слои заранее не создавать.
- Сессию, роль и владельца ресурса проверяет сервер в каждой защищённой операции. Цене, сумме, роли, статусу и идентификаторам владельца из браузера не доверять.
- Заказ и остатки меняются в одной транзакции; отрицательный остаток невозможен.
- Деньги — `NUMERIC`, SQL — параметризованный. Применённые миграции не переписывать.
- Prisma, Payload, микросервисы и внешние провайдеры — только после согласования.
- Секреты не коммитить и не выводить в логи.

## Перед завершением
Запустить `npm run lint`, `npm run typecheck`, `npm test` и `npm run build`; при изменениях БД — ещё `npm run test:integration`. Честно сообщить результат, включая то, что не проверено.
