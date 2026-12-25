import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "@/components/ui/data-table";
import { formatDateTime } from "@/lib/format/date";
import { formatSom } from "@/lib/format/money";
import { AdminPage, ListSkeleton } from "@/modules/admin/components/admin-page";
import {
  EmptyList,
  ListTools,
  Pager,
} from "@/modules/admin/components/list-tools";
import { OrderStatus } from "@/modules/admin/components/order-status";
import { readParams } from "@/modules/admin/params";
import { listAdminOrders } from "@/modules/admin/server/orders";
import { requireAdmin } from "@/modules/auth/server/current-user";

const path = "/admin/orders";

export default function OrdersPage(props: PageProps<"/admin/orders">) {
  return (
    <AdminPage
      title="Заказы"
      description="Откройте заказ, чтобы увидеть его историю, контакты обеих сторон или отменить его."
    >
      <Suspense fallback={<ListSkeleton />}>
        <Orders {...props} />
      </Suspense>
    </AdminPage>
  );
}

async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const params = readParams(await searchParams);
  const { rows, hasNext } = await listAdminOrders(params);

  return (
    <>
      <ListTools
        path={path}
        params={params}
        search="Номер, покупатель или магазин"
        tabs={[
          { show: "", label: "Текущие" },
          { show: "finished", label: "Завершённые" },
        ]}
      />
      {rows.length === 0 ? (
        <EmptyList
          params={params}
          text="Таких заказов нет. Новый появится здесь сразу после оформления."
        />
      ) : (
        <DataTable
          caption="Заказы"
          columns={[
            { label: "Заказ" },
            { label: "Покупатель", labelOnPhone: true },
            { label: "Магазин", labelOnPhone: true },
            { label: "Состояние" },
            { label: "Сумма", align: "end", phoneCorner: true },
          ]}
          rows={rows.map((order) => ({
            key: order.id,
            cells: [
              <span key="number">
                <Link
                  href={`${path}/${order.id}`}
                  className="font-semibold text-primary tabular-nums underline-offset-4 hover:underline max-md:text-xl"
                >
                  № {order.number}
                </Link>
                <span className="block text-base text-muted">
                  {formatDateTime(order.createdAt)}
                </span>
              </span>,
              <span key="customer" className="wrap-anywhere">
                {order.customer}
              </span>,
              <span key="shop" className="wrap-anywhere">
                {order.shop}
              </span>,
              <span key="status">
                <OrderStatus order={order} />
                <span className="block text-base text-muted">
                  с {formatDateTime(order.updatedAt)}
                </span>
              </span>,
              <span
                key="total"
                className="font-semibold whitespace-nowrap tabular-nums max-md:text-xl"
              >
                {formatSom(order.total)} сом
              </span>,
            ],
          }))}
        />
      )}
      <Pager path={path} params={params} hasNext={hasNext} />
    </>
  );
}
