import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { MoreMenu } from "@/components/ui/more-menu";
import { StatusMessage } from "@/components/ui/status-message";
import { formatSom } from "@/lib/format/money";
import { requireUser } from "@/modules/auth/server/current-user";
import { NewOrdersBadge } from "@/modules/orders/components/new-orders-badge";
import { OrderStats } from "@/modules/orders/components/order-stats";
import { listOwnProducts } from "@/modules/products/server/products";
import type { OwnProduct } from "@/modules/products/types";
import { formatAmount, units } from "@/modules/products/units";
import { ShopForm } from "@/modules/sellers/components/shop-form";
import type { Shop } from "@/modules/sellers/schemas";
import { findShop } from "@/modules/sellers/server/shop";
import { getPhone } from "@/modules/users/server/profile";
import { photoUrl } from "@/modules/products/photo-url";
import { listRegions } from "@/modules/users/server/regions";

export const metadata: Metadata = { title: "Мой магазин" };

export default function SellerPage() {
  return (
    <div className="page-width pt-6 md:pt-8">
      <Suspense fallback={<p className="text-muted">Загружаем магазин…</p>}>
        <SellerShop />
      </Suspense>
    </div>
  );
}

async function SellerShop() {
  const { id } = await requireUser();
  const shop = await findShop(id);
  return shop ? <ShopProducts shop={shop} /> : <OpenShop userId={id} />;
}

async function OpenShop({ userId }: { userId: string }) {
  const [phone, regions] = await Promise.all([getPhone(userId), listRegions()]);

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-16">
      <div>
        <h1 className="text-3xl md:text-5xl">Откройте магазин</h1>
        <p className="mt-2 mb-7 text-muted md:text-xl">
          Он заработает сразу, ждать одобрения не нужно.
        </p>
        <div data-tour="shop-form">
          <ShopForm regions={regions} needsPhone={!phone} />
        </div>
      </div>
      <div className="relative hidden min-h-120 overflow-hidden rounded-cover bg-surface md:block">
        <Image
          src="/images/covers/market.jpg"
          alt=""
          fill
          sizes="50vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}

async function ShopProducts({ shop }: { shop: Shop }) {
  const products = await listOwnProducts(shop.id);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="max-md:flex max-md:w-full max-md:items-center max-md:justify-between max-md:gap-3">
          <h1 className="text-3xl wrap-anywhere md:text-5xl">{shop.name}</h1>
          <div data-tour="shop-links" className="-mr-2 md:hidden">
            <MoreMenu title={shop.name}>
              <Link href="/seller/settings" className={buttonStyles("outline")}>
                Изменить магазин
              </Link>
              <Link
                href={`/sellers/${shop.id}`}
                className={buttonStyles("outline")}
              >
                Как видит покупатель
              </Link>
            </MoreMenu>
          </div>
          <div
            data-tour="shop-links"
            className="mt-1 flex max-md:hidden flex-wrap gap-x-6 font-medium text-primary"
          >
            <Link
              href="/seller/settings"
              className="flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              Изменить магазин
            </Link>
            <Link
              href={`/sellers/${shop.id}`}
              className="flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              Как видит покупатель
            </Link>
          </div>
        </div>
        <div
          data-tour="shop-actions"
          className="flex flex-wrap gap-2 max-md:w-full max-md:*:flex-auto max-md:*:px-3 md:gap-3"
        >
          <Link href="/seller/orders" className={buttonStyles("soft")}>
            Заказы
            <NewOrdersBadge />
          </Link>
          {products.length > 0 && (
            <Link href="/seller/products/new" className={buttonStyles()}>
              Добавить товар
            </Link>
          )}
        </div>
      </div>
      {shop.isSuspended && (
        <div role="status" className="mt-6 rounded-photo bg-tint p-5">
          <p className="text-lg font-medium text-primary-deep">
            Магазин приостановлен
          </p>
          <p className="mt-1">
            {shop.isSuspendedByAdmin
              ? "Так решил администратор."
              : "Несколько заказов подряд остались без ответа."}{" "}
            Покупатели пока не видят ваши товары. Вернуть магазин может
            администратор.
          </p>
        </div>
      )}
      <OrderStats sellerId={shop.id} />
      {products.length === 0 ? (
        <StatusMessage
          title="Добавьте первый товар"
          description="Нужны фото, цена и количество. Покупатели увидят его сразу."
          action={
            <Link href="/seller/products/new" className={buttonStyles()}>
              Добавить товар
            </Link>
          }
        />
      ) : (
        <ul
          data-tour="shop-products"
          className="mt-6 grid gap-3 md:mt-9 md:grid-cols-2 md:gap-5"
        >
          {products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  );
}

function ProductRow({ product }: { product: OwnProduct }) {
  const { id, name, photoKey, price, stock, unit, status, isHidden } = product;
  const isEmpty = Number(stock) === 0;

  return (
    <li className="panel px-3">
      <Link
        href={`/seller/products/${id}`}
        className="group flex items-center gap-4 rounded-control py-3.5"
      >
        <Image
          src={photoUrl(photoKey)}
          alt=""
          width={176}
          height={176}
          className={`size-22 shrink-0 rounded-control bg-surface object-cover ${status === "paused" || isHidden ? "opacity-45 grayscale" : ""}`}
        />
        <span className="min-w-0 flex-1">
          <span className="block font-medium wrap-anywhere group-hover:text-primary">
            {name}
          </span>
          <span className="block text-muted">
            {formatSom(price)} сом/{units[unit].label}
          </span>
          <span
            className={`block ${isEmpty ? "font-medium text-danger" : "text-muted"}`}
          >
            {isEmpty ? "Закончился" : `Осталось ${formatAmount(stock, unit)}`}
            {isHidden
              ? ", скрыт из-за жалоб"
              : status === "paused" && ", снят с продажи"}
          </span>
          <span className="block font-medium text-primary md:hidden">
            Изменить
          </span>
        </span>
        <span className="font-medium text-primary max-md:hidden">Изменить</span>
      </Link>
    </li>
  );
}
