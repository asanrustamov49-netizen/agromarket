import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Tip } from "@/components/ui/tip";
import { formatDateTime } from "@/lib/format/date";
import { formatSom } from "@/lib/format/money";
import { requireUser } from "@/modules/auth/server/current-user";
import { amountDue } from "@/modules/orders/amount-due";
import { CancelOrder } from "@/modules/orders/components/cancel-order";
import { OrderItems } from "@/modules/orders/components/order-items";
import { StatusTrack } from "@/modules/orders/components/status-track";
import { orderIdSchema } from "@/modules/orders/schemas";
import { findOrder, type OrderPart } from "@/modules/orders/server/orders";
import {
  answerDeadline,
  isStopped,
  statusLabel,
} from "@/modules/orders/statuses";
import { formatPhone } from "@/modules/users/phone";

export const metadata: Metadata = { title: "Заказ" };

type Props = PageProps<"/orders/[id]">;

export default function OrderPage(props: Props) {
  return (
    <div className="page-width pt-4 md:pt-8">
      <Suspense fallback={<p className="text-muted">Загружаем заказ…</p>}>
        <Order {...props} />
      </Suspense>
    </div>
  );
}

async function Order({ params, searchParams }: Props) {
  const user = await requireUser();
  const id = orderIdSchema.safeParse((await params).id);
  const order = id.success ? await findOrder(user.id, id.data) : undefined;
  if (!order) notFound();
  const { placed } = await searchParams;

  return (
    <>
      <Link
        href="/orders"
        className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
      >
        Мои заказы
      </Link>
      <div className="mt-1 mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h1 className="text-3xl md:text-5xl">Заказ № {order.number}</h1>
          <p className="mt-2 text-muted">{formatDateTime(order.createdAt)}</p>
        </div>
        <p className="text-muted">
          К оплате{" "}
          <span className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatSom(amountDue(order.parts))} сом
          </span>
        </p>
      </div>
      {placed && (
        <p
          role="status"
          className="mb-6 rounded-control bg-tint px-4 py-3 text-primary-deep"
        >
          Заказ создан. Дождитесь ответа продавца, прежде чем ехать за товаром.
        </p>
      )}
      <div className="flex flex-col gap-5">
        {order.parts.map((part) => (
          <Part key={part.id} part={part} createdAt={order.createdAt} />
        ))}
      </div>
    </>
  );
}

function Part({ part, createdAt }: { part: OrderPart; createdAt: Date }) {
  const isWaiting = part.status === "pending_confirmation";
  const isAccepted =
    !isWaiting && !isStopped(part.status) && part.status !== "completed";

  return (
    <section className="grid gap-5 panel p-5 md:grid-cols-[2fr_3fr] md:gap-12 md:p-7">
      <div className="flex flex-col items-start gap-4">
        <h2 className="text-2xl wrap-anywhere">
          <Link
            href={`/sellers/${part.sellerId}`}
            className="underline-offset-4 hover:underline"
          >
            {part.shop}
          </Link>
        </h2>
        <div className="w-full">
          <StatusTrack
            status={part.status}
            label={statusLabel("customer", part.status, part.cancelledBy)}
          />
        </div>
        {isWaiting && (
          <p className="text-muted">
            Если продавец не ответит до{" "}
            {formatDateTime(answerDeadline(createdAt))}, заказ отменится сам.
          </p>
        )}
        {part.reason && <p>Причина: {part.reason}</p>}
        {!isStopped(part.status) && (
          <p className="relative text-muted wrap-anywhere">
            Забрать: {part.region}, {part.pickupPlace}
            <Tip label="как забрать">
              Доставки нет. Приезжайте, когда статус станет «Можно забирать», и
              заплатите продавцу на месте.
            </Tip>
          </p>
        )}
        {part.phone && (
          <a
            href={`tel:${part.phone}`}
            className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
          >
            Позвонить: {formatPhone(part.phone)}
          </a>
        )}
        {isWaiting && <CancelOrder partId={part.id} />}
        {isAccepted && (
          <p className="text-base text-muted">
            Передумали? Позвоните продавцу, он отменит заказ.
          </p>
        )}
      </div>
      <div className="border-t border-border md:border-t-0 md:border-l md:pl-12">
        <OrderItems items={part.items} />
        <p className="flex items-baseline justify-between border-t border-border pt-4 text-muted">
          Сумма у этого продавца
          <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatSom(part.total)} сом
          </span>
        </p>
      </div>
    </section>
  );
}
