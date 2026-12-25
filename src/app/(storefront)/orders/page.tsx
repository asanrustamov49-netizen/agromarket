import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { requireUser } from "@/modules/auth/server/current-user";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { OrderCard } from "@/modules/orders/components/order-cards";
import { listOrders } from "@/modules/orders/server/orders";

export const metadata: Metadata = { title: "Мои заказы" };

export default function OrdersPage() {
  return (
    <div className="page-width pt-6 md:pt-8">
      <h1 className="text-3xl md:text-5xl">Мои заказы</h1>
      <Suspense fallback={<p className="mt-7 text-muted">Загружаем заказы…</p>}>
        <Orders />
      </Suspense>
    </div>
  );
}

async function Orders() {
  const { id } = await requireUser();
  const orders = await listOrders(id);

  if (orders.length === 0) {
    return (
      <>
        <StatusMessage
          title="Заказов пока нет"
          description="Здесь появятся ваши заказы и ответы продавцов."
          action={
            <Link href="/catalog" className={buttonStyles()}>
              Открыть каталог
            </Link>
          }
        />
        <ProductShelf title="Недавно добавили" />
      </>
    );
  }

  return (
    <>
      <ul className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-5">
        {orders.map((order) => (
          <li key={order.id}>
            <OrderCard order={order} />
          </li>
        ))}
      </ul>
      <ProductShelf title="Посмотрите ещё" />
    </>
  );
}
