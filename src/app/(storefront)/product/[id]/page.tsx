import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { StructuredData } from "@/components/shared/structured-data";
import { siteConfig } from "@/config/site";
import { siteUrl } from "@/lib/env/site-url";
import { productData } from "@/modules/catalog/structured-data";
import { Tip } from "@/components/ui/tip";
import { formatSom } from "@/lib/format/money";
import { BuyBox } from "@/modules/cart/components/buy-box";
import { Complaint } from "@/modules/products/components/complaint";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { FavoriteButton } from "@/modules/favorites/components/favorite-button";
import { findProduct } from "@/modules/catalog/server/listing";
import { productIdSchema } from "@/modules/products/schemas";
import { photoUrl } from "@/modules/products/photo-url";
import { formatAmount, units } from "@/modules/products/units";

type Props = PageProps<"/product/[id]">;

async function getProduct(params: Props["params"]) {
  const id = productIdSchema.safeParse((await params).id);
  return (id.success && (await findProduct(id.data))) || notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params);
  const { id, name, price, unit, region, shop, photoKey } = product;
  const description = `${name}: ${formatSom(price)} сом за 1 ${units[unit].label}. Продавец «${shop}», ${region}. Самовывоз, оплата при получении.`;
  return {
    title: `${name}, ${region}`,
    description,
    alternates: { canonical: `/product/${id}` },
    // Свой openGraph заменяет общий целиком, поэтому имя сайта повторяется.
    openGraph: {
      type: "website",
      locale: "ru_KG",
      siteName: siteConfig.name,
      url: `/product/${id}`,
      images: [{ url: photoUrl(photoKey), alt: name }],
    },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="page-width pt-0 md:pt-4">
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
    </div>
  );
}

async function Product({ params }: Pick<Props, "params">) {
  const product = await getProduct(params);
  const { name, price, stock, unit, isAvailable, description } = product;
  const facts: [string, ReactNode][] = [
    [
      "Продавец",
      <Link
        key="shop"
        href={`/sellers/${product.sellerId}`}
        className="-my-2.5 inline-block py-2.5 text-primary underline underline-offset-4"
      >
        {product.shop}
      </Link>,
    ],
    ["Откуда", product.region],
    [
      "Как получить",
      <span key="pickup" className="relative inline-flex items-center">
        Самовывоз
        <Tip label="самовывоз">
          Доставки нет. Точное место увидите в корзине, а телефон продавца — в
          заказе.
        </Tip>
      </span>,
    ],
    ["В наличии", isAvailable ? formatAmount(stock, unit) : "Нет в наличии"],
  ];
  if (product.minOrder) {
    facts.push(["Продаётся от", formatAmount(product.minOrder, unit)]);
  }

  return (
    <>
      <StructuredData data={productData(product, siteUrl)} />
      <article className="grid gap-6 md:grid-cols-2 md:gap-14">
        <div className="relative -mx-4 aspect-square overflow-hidden bg-surface md:mx-0 md:rounded-cover">
          <Image
            src={photoUrl(product.photoKey)}
            alt={name}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1440px) 690px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
          <Suspense>
            <FavoriteButton productId={product.id} />
          </Suspense>
        </div>
        <div className="flex flex-col md:pt-4">
          <Link
            href={`/catalog?category=${product.categorySlug}`}
            className="flex min-h-11 items-center self-start font-medium text-primary underline-offset-4 hover:underline"
          >
            {product.category}
          </Link>
          <h1 className="text-3xl wrap-anywhere md:text-5xl">{name}</h1>
          <p data-tour="price" className="mt-4 text-lg text-muted md:mt-6">
            <span className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
              {formatSom(price)}
            </span>{" "}
            сом за 1 {units[unit].label}
          </p>
          <Suspense fallback={<div className="mt-7 h-13" />}>
            <div data-tour="order" className="grid">
              <BuyBox productId={product.id} />
            </div>
          </Suspense>
          <dl data-tour="facts" className="panel mt-6 px-4 md:px-6">
            {facts.map(([term, value]) => (
              <div
                key={term}
                className="flex justify-between gap-6 border-b border-border py-3.5 last:border-b-0"
              >
                <dt className="text-muted">{term}</dt>
                <dd className="text-right font-medium wrap-anywhere">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {description && (
            <p className="mt-6 max-w-prose wrap-anywhere whitespace-pre-line">
              {description}
            </p>
          )}
          <Suspense>
            <div data-tour="complaint">
              <Complaint productId={product.id} />
            </div>
          </Suspense>
        </div>
      </article>
      <Suspense>
        <ProductShelf
          title="Посмотрите ещё"
          filters={[
            { sellerId: product.sellerId },
            { category: product.categorySlug },
            {},
          ]}
          exclude={[product.id]}
        />
      </Suspense>
    </>
  );
}

function ProductSkeleton() {
  return (
    <div role="status" className="grid gap-6 md:grid-cols-2 md:gap-14">
      <span className="sr-only">Загружаем товар</span>
      <div className="-mx-4 aspect-square animate-pulse bg-surface md:mx-0 md:rounded-cover" />
      <div className="animate-pulse md:pt-14">
        <div className="h-10 w-2/3 rounded-md bg-surface" />
        <div className="mt-6 h-12 w-1/2 rounded-md bg-surface" />
      </div>
    </div>
  );
}
