import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/server/current-user";
import { OfferForm } from "@/modules/products/components/offer-form";
import { PauseButton } from "@/modules/products/components/pause-button";
import { productIdSchema } from "@/modules/products/schemas";
import { findOwnProduct } from "@/modules/products/server/products";
import { formatAmount } from "@/modules/products/units";
import { photoUrl } from "@/modules/products/photo-url";
import type { OwnProduct as OwnProductData } from "@/modules/products/types";
import type { Shop } from "@/modules/sellers/schemas";
import { findShop } from "@/modules/sellers/server/shop";

export const metadata: Metadata = { title: "Мой товар" };

type Props = PageProps<"/seller/products/[id]">;

export default function OwnProductPage(props: Props) {
  return (
    <div className="page-width pt-4 md:pt-8">
      <Link
        href="/seller"
        className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
      >
        Мой магазин
      </Link>
      <Suspense fallback={<p className="text-muted">Загружаем товар…</p>}>
        <OwnProduct {...props} />
      </Suspense>
    </div>
  );
}

function saleState(product: OwnProductData, shop: Shop): string {
  if (product.isHidden) {
    return "Скрыт из-за жалоб покупателей. Вернуть товар может администратор";
  }
  if (product.status === "paused") {
    return "Снят с продажи, покупатели его не видят";
  }
  return shop.isSuspended
    ? "Магазин приостановлен, покупатели не видят товар"
    : "В продаже";
}

async function OwnProduct({ params, searchParams }: Props) {
  const user = await requireUser();
  const shop = await findShop(user.id);
  if (!shop) redirect("/seller");

  const id = productIdSchema.safeParse((await params).id);
  const product = id.success
    ? await findOwnProduct(shop.id, id.data)
    : undefined;
  if (!product) notFound();

  const isPaused = product.status === "paused";
  const isVisible = !isPaused && !product.isHidden && !shop.isSuspended;
  const belowMinimum =
    product.minOrder !== null &&
    Number(product.stock) > 0 &&
    Number(product.stock) < Number(product.minOrder);
  const justAdded = "added" in (await searchParams) && isVisible;

  return (
    <>
      <h1 className="mt-1 text-3xl wrap-anywhere md:text-5xl">
        {product.name}
      </h1>
      {justAdded ? (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-photo bg-tint p-5"
        >
          <p className="text-lg font-medium text-primary-deep">
            Готово, товар уже в продаже.
          </p>
          <Link href="/seller/products/new" className={buttonStyles()}>
            Добавить ещё товар
          </Link>
        </div>
      ) : (
        <p className="mt-2 text-muted md:text-xl">{saleState(product, shop)}</p>
      )}
      <div className="mt-6 grid gap-7 md:mt-9 md:grid-cols-2 md:gap-14">
        <div className="relative aspect-4/3 overflow-hidden rounded-photo bg-surface md:aspect-square">
          <Image
            src={photoUrl(product.photoKey)}
            alt={product.name}
            fill
            sizes="(min-width: 1240px) 560px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          {belowMinimum && product.minOrder && (
            <p className="mb-5 rounded-control bg-tint px-4 py-3 text-primary-deep">
              Осталось меньше минимального заказа (
              {formatAmount(product.minOrder, product.unit)}), поэтому
              покупатели видят «Нет в наличии».
            </p>
          )}
          <h2 className="mb-5 text-2xl">Цена и остаток</h2>
          <OfferForm product={product} />
          <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
            <Link
              href={`/seller/products/${product.id}/edit`}
              className={buttonStyles("soft")}
            >
              Изменить фото и описание
            </Link>
            {isVisible && (
              <Link
                href={`/product/${product.id}`}
                className={buttonStyles("soft")}
              >
                Как видит покупатель
              </Link>
            )}
            {!product.isHidden && <PauseButton product={product} />}
          </div>
        </div>
      </div>
    </>
  );
}
