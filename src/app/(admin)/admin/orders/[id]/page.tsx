import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { z } from "zod";
import { formatDateTime } from "@/lib/format/date";
import { formatSom } from "@/lib/format/money";
import { ListSkeleton } from "@/modules/admin/components/admin-page";
import { OrderStatus } from "@/modules/admin/components/order-status";
import { OverrideOrder } from "@/modules/admin/components/override-order";
import {
  findAdminOrder,
  type AdminOrderDetails,
  type OrderEvent,
} from "@/modules/admin/server/orders";
import { requireAdmin } from "@/modules/auth/server/current-user";
import { path, statusLabel } from "@/modules/orders/statuses";
import { formatAmount } from "@/modules/products/units";
import { formatPhone } from "@/modules/users/phone";

type Props = PageProps<"/admin/orders/[id]">;

export default function OrderPage({ params }: Props) {
  return (
    <div className="px-4 pt-4 pb-12 md:px-8 lg:px-10 lg:pt-7">
      <Link
        href="/admin/orders"
        className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
      >
        Все заказы
      </Link>
      <Suspense fallback={<ListSkeleton />}>
        <Order params={params} />
      </Suspense>
    </div>
  );
}

async function Order({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const id = z.uuid().safeParse((await params).id);
  const order = id.success ? await findAdminOrder(id.data) : undefined;
  if (!order) notFound();
  const isActive = path.includes(order.status) && order.status !== "completed";

  return (
    <>
      <h1 className="text-3xl md:text-4xl">Заказ № {order.number}</h1>
      <p className="mt-2">
        <OrderStatus order={order} />
      </p>
      <div className="mt-7 grid gap-x-12 gap-y-9 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start gap-9">
          <dl className="grid gap-5 sm:grid-cols-3">
            <Contact
              label="Покупатель"
              name={order.customer}
              phone={order.customerPhone}
            />
            <Contact
              label="Продавец"
              name={order.shop}
              phone={order.sellerPhone}
            />
            <div>
              <dt className="text-base text-muted">Где забирают</dt>
              <dd className="wrap-anywhere">
                {order.region}, {order.pickupPlace}
              </dd>
            </div>
          </dl>
          <Items order={order} />
          {isActive && (
            <div>
              <OverrideOrder partId={order.id} />
            </div>
          )}
        </div>
        <section>
          <h2 className="mb-4 text-2xl">История</h2>
          <History order={order} />
        </section>
      </div>
    </>
  );
}

function Contact({
  label,
  name,
  phone,
}: {
  label: string;
  name: string;
  phone: string | null;
}) {
  return (
    <div>
      <dt className="text-base text-muted">{label}</dt>
      <dd className="wrap-anywhere">
        {name}
        {phone && (
          <a
            href={`tel:${phone}`}
            className="flex min-h-11 items-center font-medium whitespace-nowrap text-primary underline-offset-4 hover:underline"
          >
            {formatPhone(phone)}
          </a>
        )}
      </dd>
    </div>
  );
}

function Items({ order }: { order: AdminOrderDetails }) {
  return (
    <section>
      <h2 className="mb-3 text-2xl">Состав</h2>
      <ul className="panel px-4 md:px-6">
        {order.items.map(
          ({ productId, name, quantity, unit, price, amount }) => (
            <li
              key={productId}
              className="flex items-baseline justify-between gap-6 border-b border-border py-3 last:border-b-0"
            >
              <span className="min-w-0 wrap-anywhere">
                {name}
                <span className="block text-base text-muted">
                  {formatAmount(quantity, unit)} × {formatSom(price)} сом
                </span>
              </span>
              <span className="whitespace-nowrap tabular-nums">
                {formatSom(amount)} сом
              </span>
            </li>
          ),
        )}
      </ul>
      <p className="flex items-baseline justify-between gap-6 pt-3">
        <span className="text-muted">Сумма</span>
        <span className="text-2xl font-semibold tracking-tight tabular-nums">
          {formatSom(order.total)} сом
        </span>
      </p>
    </section>
  );
}

const cancelledBy = (event: OrderEvent) =>
  event.status === "cancelled" ? event.by : null;

function History({ order }: { order: AdminOrderDetails }) {
  return (
    <ol className="ml-1 border-l-2 border-tint">
      <Step title="Покупатель оформил заказ" at={order.createdAt} />
      {order.events.map((event) => (
        <Step
          key={event.id}
          title={statusLabel("admin", event.status, cancelledBy(event))}
          at={event.createdAt}
        >
          {event.reason && <p className="text-base">{event.reason}</p>}
        </Step>
      ))}
    </ol>
  );
}

function Step({
  title,
  at,
  children,
}: {
  title: string;
  at: Date;
  children?: ReactNode;
}) {
  return (
    <li className="relative pb-5 pl-5 before:absolute before:top-2 before:-left-[0.4375rem] before:size-3 before:rounded-full before:bg-primary last:pb-0">
      <p className="font-medium">{title}</p>
      {children}
      <p className="text-base text-muted">{formatDateTime(at)}</p>
    </li>
  );
}
