import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/ui/icon";
import { TabLinks } from "@/components/ui/tab-links";
import { formatSom } from "@/lib/format/money";
import { AdminPage, ListSkeleton } from "@/modules/admin/components/admin-page";
import { AuditLines } from "@/modules/admin/components/audit-lines";
import { CaseList } from "@/modules/admin/components/case-list";
import { readParams } from "@/modules/admin/params";
import { listAudit } from "@/modules/admin/server/audit";
import { getOverview, listCases } from "@/modules/admin/server/overview";
import { requireAdmin } from "@/modules/auth/server/current-user";

export default function OverviewPage({ searchParams }: PageProps<"/admin">) {
  return (
    <AdminPage title="Обзор">
      <Suspense fallback={<ListSkeleton />}>
        <Figures />
        <div className="mt-10 grid gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
          <Cases searchParams={searchParams} />
          <LastActions />
        </div>
      </Suspense>
    </AdminPage>
  );
}

async function Figures() {
  await requireAdmin();
  const { waitingOrders, monthOrders, monthSales, workingShops, shops } =
    await getOverview();
  const figures = [
    { label: "Ждут ответа продавца", value: String(waitingOrders) },
    { label: "Заказов за 30 дней", value: String(monthOrders) },
    { label: "Выдано за 30 дней", value: `${formatSom(monthSales)} сом` },
    { label: "Магазинов работает", value: `${workingShops} из ${shops}` },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-photo border border-border bg-border lg:grid-cols-4">
      {figures.map(({ label, value }) => (
        <div
          key={label}
          className="flex flex-col-reverse justify-end gap-1 bg-background p-4 md:p-5"
        >
          <dt className="text-base text-muted">{label}</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

async function Cases({
  searchParams,
}: Pick<PageProps<"/admin">, "searchParams">) {
  await requireAdmin();
  const isDecided = readParams(await searchParams).show === "decided";
  const cases = await listCases(isDecided);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Сайт остановил сам</h2>
        <TabLinks
          label="Какие показать"
          items={[
            { href: "/admin", label: "Решить", current: !isDecided },
            {
              href: "/admin?show=decided",
              label: "Не возвращены",
              current: isDecided,
            },
          ]}
        />
      </div>
      {cases.length > 0 ? (
        <CaseList cases={cases} isDecided={isDecided} />
      ) : (
        <NoCases isDecided={isDecided} />
      )}
    </section>
  );
}

function NoCases({ isDecided }: { isDecided: boolean }) {
  return (
    <div className="flex items-start gap-4 rounded-photo bg-tint p-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-primary">
        <Icon name="check" />
      </span>
      <div>
        <p className="font-semibold text-primary-deep">
          {isDecided ? "Ничего не скрыто" : "Решать нечего"}
        </p>
        <p className="mt-0.5">
          {isDecided
            ? "Здесь останутся товары и магазины, которые вы решили не возвращать."
            : "Сюда попадёт товар после трёх жалоб и магазин после трёх заказов подряд без ответа."}
        </p>
      </div>
    </div>
  );
}

async function LastActions() {
  await requireAdmin();
  const { rows } = await listAudit({ q: "", show: "", page: 1 });

  return (
    <section>
      <div className="mb-4 flex min-h-13 items-center justify-between gap-4">
        <h2 className="text-2xl">Последнее</h2>
        {rows.length > 0 && (
          <Link
            href="/admin/journal"
            className="flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
          >
            Весь журнал
          </Link>
        )}
      </div>
      {rows.length > 0 ? (
        <AuditLines entries={rows.slice(0, 5)} />
      ) : (
        <p className="text-muted">
          Здесь появятся решения сайта и администратора.
        </p>
      )}
    </section>
  );
}
