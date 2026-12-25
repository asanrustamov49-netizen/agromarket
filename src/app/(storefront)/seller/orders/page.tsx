import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { TabLinks } from "@/components/ui/tab-links";
import { formatDateTime } from "@/lib/format/date";
import { formatSom } from "@/lib/format/money";
import { requireUser } from "@/modules/auth/server/current-user";
import { OrderItems } from "@/modules/orders/components/order-items";
import { SellerOrderActions } from "@/modules/orders/components/seller-order-actions";
import { StatusTrack } from "@/modules/orders/components/status-track";
import {
  listSellerOrders,
  type SellerOrder,
} from "@/modules/orders/server/orders";
import {
  answerDeadline,
  isStopped,
  statusLabel,
} from "@/modules/orders/statuses";
import { findShop } from "@/modules/sellers/server/shop";
import { formatPhone } from "@/modules/users/phone";

export const metadata: Metadata = { title: "Заказы покупателей" };

type Props = Pick<PageProps<"/seller/orders">, "searchParams">;

export default function SellerOrdersPage({ searchParams }: Props) {
  return (
    <div className="page-width pt-4 md:pt-8">
      <Suspense fallback={<p className="text-muted">Загружаем заказы…</p>}>
        <SellerOrders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SellerOrders({ searchParams }: Props) {
  const user = await requireUser();
  const shop = await findShop(user.id);
  if (!shop) redirect("/seller");
  const isFinished = (await searchParams).show === "finished";
  const orders = await listSellerOrders(shop.id, isFinished);

  return (
    <>
      <Link
        href="/seller"
        className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
      >
        {shop.name}
      </Link>
      <div className="mt-1 mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl md:text-5xl">Заказы покупателей</h1>
        <TabLinks
          label="Какие заказы показать"
          items={[
            { href: "/seller/orders", label: "Текущие", current: !isFinished },
            {
              href: "/seller/orders?show=finished",
              label: "Завершённые",
              current: isFinished,
            },
          ]}
        />
      </div>
      {orders.length === 0 ? (
        <StatusMessage
          title={isFinished ? "Завершённых пока нет" : "Новых заказов нет"}
          description="Когда покупатель закажет ваш товар, заказ появится здесь, а в меню загорится число."
          action={
            <Link href="/seller" className={buttonStyles("soft")}>
              Мои товары
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-5">
          {orders.map((order) => (
            <SellerOrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}
    </>
  );
}

function SellerOrderCard({ order }: { order: SellerOrder }) {
  return (
    <li className="grid gap-5 panel p-5 md:grid-cols-[2fr_3fr] md:gap-12 md:p-7">
      <div className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl">№ {order.number}</h2>
          <span className="text-base text-muted">
            {formatDateTime(order.createdAt)}
          </span>
        </div>
        <StatusTrack
          status={order.status}
          label={statusLabel("seller", order.status, order.cancelledBy)}
        />
        {order.status === "pending_confirmation" && (
          <p className="text-muted">
            Ответьте до {formatDateTime(answerDeadline(order.createdAt))}, иначе
            заказ отменится сам.
          </p>
        )}
        {order.reason && <p className="text-muted">Причина: {order.reason}</p>}
        <p className="wrap-anywhere">
          {order.customerName}
          <a
            href={`tel:${order.customerPhone}`}
            className="flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
          >
            Позвонить: {formatPhone(order.customerPhone)}
          </a>
        </p>
        <SellerOrderActions
          key={order.status}
          partId={order.id}
          status={order.status}
        />
      </div>
      <div className="border-t border-border md:border-t-0 md:border-l md:pl-12">
        <OrderItems items={order.items} />
        <p className="flex items-baseline justify-between border-t border-border pt-4 text-muted">
          {isStopped(order.status) ? "Сумма заказа" : "Получите при выдаче"}
          <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatSom(order.total)} сом
          </span>
        </p>
      </div>
    </li>
  );
}
