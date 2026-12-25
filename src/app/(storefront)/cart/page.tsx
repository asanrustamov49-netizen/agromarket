import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { requireUser } from "@/modules/auth/server/current-user";
import { buyable, groupByShop, seenLine } from "@/modules/cart/cart";
import { CartRow } from "@/modules/cart/components/cart-row";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { listCart } from "@/modules/cart/server/cart";
import { sumAmounts } from "@/modules/cart/totals";
import { CheckoutForm } from "@/modules/orders/components/checkout-form";
import { formatPhone } from "@/modules/users/phone";
import { getPhone } from "@/modules/users/server/profile";

export const metadata: Metadata = { title: "Корзина" };

export default function CartPage() {
  return (
    <div className="page-width pt-6 md:pt-8">
      <h1 className="text-3xl md:text-5xl">Корзина</h1>
      <Suspense
        fallback={<p className="mt-7 text-muted">Загружаем корзину…</p>}
      >
        <Cart />
      </Suspense>
    </div>
  );
}

async function Cart() {
  const { id, name } = await requireUser();
  const [items, phone] = await Promise.all([listCart(id), getPhone(id)]);

  if (items.length === 0) {
    return (
      <>
        <StatusMessage
          title="Здесь пока пусто"
          description="Выберите продукты в каталоге. Можно заказать сразу у нескольких фермеров."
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

  const toBuy = buyable(items);
  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-8 md:grid-cols-[1fr_24rem] md:gap-14">
      <div className="flex flex-col gap-8">
        {groupByShop(items).map((shopItems) => {
          const { sellerId, shop, region, pickupPlace } = shopItems[0];
          return (
            <section key={sellerId}>
              <h2 className="text-2xl wrap-anywhere">
                <Link
                  href={`/sellers/${sellerId}`}
                  className="underline-offset-4 hover:underline"
                >
                  {shop}
                </Link>
              </h2>
              <p className="mt-1 text-muted wrap-anywhere">
                Забрать: {region}, {pickupPlace}
              </p>
              <ul className="panel mt-3 px-4 md:px-6">
                {shopItems.map((item) => (
                  <CartRow key={item.productId} item={item} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <CheckoutForm
        orderKey={randomUUID()}
        seen={toBuy.map(seenLine)}
        total={sumAmounts(toBuy.map(({ amount }) => amount))}
        name={name}
        phone={phone && formatPhone(phone)}
      />
    </div>
  );
}
