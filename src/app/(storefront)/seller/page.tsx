import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { formatSom } from "@/lib/format/money";
import { requireUser } from "@/modules/auth/server/current-user";
import { listOwnProducts } from "@/modules/products/server/products";
import type { OwnProduct } from "@/modules/products/types";
import { formatAmount, units } from "@/modules/products/units";
import { ShopForm } from "@/modules/sellers/components/shop-form";
import type { Shop } from "@/modules/sellers/schemas";
import { findShop } from "@/modules/sellers/server/shop";
import { getPhone } from "@/modules/users/server/profile";
import { listRegions } from "@/modules/users/server/regions";

export const metadata: Metadata = { title: "Мой магазин" };

export default function SellerPage() {
  return (
    <div className="page-width pt-6 md:pt-14">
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
        <ShopForm regions={regions} needsPhone={!phone} />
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
        <div>
          <h1 className="text-3xl wrap-anywhere md:text-5xl">{shop.name}</h1>
          <Link
            href="/seller/settings"
            className="mt-1 flex min-h-11 items-center self-start font-medium text-primary underline-offset-4 hover:underline"
          >
            Изменить название или область
          </Link>
        </div>
        {products.length > 0 && (
          <Link
            href="/seller/products/new"
            className={`w-full md:w-auto ${buttonStyles()}`}
          >
            Добавить товар
          </Link>
        )}
      </div>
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
        <ul className="mt-6 grid border-t border-border md:mt-9 md:grid-cols-2 md:gap-x-14">
          {products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  );
}

function ProductRow({ product }: { product: OwnProduct }) {
  const { id, name, photoKey, price, stock, unit, status } = product;
  const isEmpty = Number(stock) === 0;

  return (
    <li className="border-b border-border">
      <Link
        href={`/seller/products/${id}`}
        className="group flex items-center gap-4 rounded-control py-3.5"
      >
        <Image
          src={`/photos/${photoKey}`}
          alt=""
          width={176}
          height={176}
          className={`size-22 shrink-0 rounded-control bg-surface object-cover ${status === "paused" ? "opacity-45 grayscale" : ""}`}
        />
        <span className="min-w-0 flex-1">
          <span className="block font-medium wrap-anywhere group-hover:text-primary">
            {name}
          </span>
          <span className="block text-muted">
            {formatSom(price)} сом/{units[unit].label}
          </span>
          <span className={isEmpty ? "text-danger" : "text-muted"}>
            {isEmpty ? "Закончился" : `Осталось ${formatAmount(stock, unit)}`}
            {status === "paused" && ", снят с продажи"}
          </span>
        </span>
        <span className="font-medium text-primary">Изменить</span>
      </Link>
    </li>
  );
}
