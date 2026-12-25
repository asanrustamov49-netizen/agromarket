import { Suspense } from "react";
import { DataTable } from "@/components/ui/data-table";
import { formatDateTime } from "@/lib/format/date";
import { AdminPage, ListSkeleton } from "@/modules/admin/components/admin-page";
import {
  EmptyList,
  ListTools,
  Pager,
} from "@/modules/admin/components/list-tools";
import { actionLabels } from "@/modules/admin/decisions";
import { readParams } from "@/modules/admin/params";
import { listAudit } from "@/modules/admin/server/audit";
import { requireAdmin } from "@/modules/auth/server/current-user";

const path = "/admin/journal";

export default function JournalPage(props: PageProps<"/admin/journal">) {
  return (
    <AdminPage
      title="Журнал"
      description="Все решения сайта и администратора. Изменить или удалить запись нельзя."
    >
      <Suspense fallback={<ListSkeleton />}>
        <Journal {...props} />
      </Suspense>
    </AdminPage>
  );
}

async function Journal({ searchParams }: PageProps<"/admin/journal">) {
  await requireAdmin();
  const params = readParams(await searchParams);
  const { rows, hasNext } = await listAudit(params);

  return (
    <>
      <ListTools
        path={path}
        params={params}
        search="Товар, магазин или человек"
        tabs={[
          { show: "", label: "Все" },
          { show: "site", label: "Сайт" },
          { show: "admin", label: "Администратор" },
        ]}
      />
      {rows.length === 0 ? (
        <EmptyList params={params} text="Записей пока нет." />
      ) : (
        <DataTable
          caption="Журнал действий"
          columns={[
            { label: "Что произошло" },
            { label: "О чём" },
            { label: "Кто решил", labelOnPhone: true },
            { label: "Когда", align: "end" },
          ]}
          rows={rows.map(({ id, action, subject, actor, createdAt }) => ({
            key: id,
            cells: [
              <span key="action" className="font-medium">
                {actionLabels[action]}
              </span>,
              <span key="subject" className="wrap-anywhere">
                {subject}
              </span>,
              <span key="actor" className="wrap-anywhere">
                {actor ?? "Сайт"}
              </span>,
              <time
                key="date"
                dateTime={createdAt.toISOString()}
                className="whitespace-nowrap text-muted"
              >
                {formatDateTime(createdAt)}
              </time>,
            ],
          }))}
        />
      )}
      <Pager path={path} params={params} hasNext={hasNext} />
    </>
  );
}
