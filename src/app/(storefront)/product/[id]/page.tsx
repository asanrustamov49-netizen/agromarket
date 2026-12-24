import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatSom } from "@/lib/format/money";
import { findProduct } from "@/modules/catalog/server/listing";
import { productIdSchema } from "@/modules/products/schemas";
import { formatAmount, units } from "@/modules/products/units";

export const metadata: Metadata = { title: "Товар" };

type Props = PageProps<"/product/[id]">;

export default function ProductPage({ params }: Props) {
  return (
    <div className="page-width pt-4 md:pt-10">
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
    </div>
  );
}

async function Product({ params }: Pick<Props, "params">) {
  const id = productIdSchema.safeParse((await params).id);
  const product = id.success ? await findProduct(id.data) : undefined;
  if (!product) notFound();

  const { name, price, stock, unit, isAvailable, description } = product;
  const facts = [
    ["Продавец", product.shop],
    ["Откуда", product.region],
    ["В наличии", isAvailable ? formatAmount(stock, unit) : "Закончился"],
  ];

  return (
    <article className="grid gap-6 md:grid-cols-2 md:gap-14">
      <div className="relative -mx-4.5 aspect-square overflow-hidden bg-surface md:mx-0 md:rounded-cover">
        <Image
          src={`/photos/${product.photoKey}`}
          alt={name}
          fill
          preload
          sizes="(min-width: 1240px) 560px, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col md:pt-4">
        <Link
          href={`/catalog?category=${product.categorySlug}`}
          className="flex min-h-11 items-center self-start font-medium text-primary underline-offset-4 hover:underline"
        >
          {product.category}
        </Link>
        <h1 className="text-3xl wrap-anywhere md:text-5xl">{name}</h1>
        <p className="mt-4 text-lg text-muted md:mt-6">
          <span className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            {formatSom(price)}
          </span>{" "}
          сом за 1 {units[unit].label}
        </p>
        <dl className="mt-7 border-t border-border">
          {facts.map(([term, value]) => (
            <div
              key={term}
              className="flex justify-between gap-6 border-b border-border py-3.5"
            >
              <dt className="text-muted">{term}</dt>
              <dd className="text-right font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        {description && (
          <p className="mt-6 max-w-prose wrap-anywhere whitespace-pre-line">
            {description}
          </p>
        )}
        <p className="mt-6 rounded-control bg-tint px-4 py-3 text-primary-deep">
          Заказ через сайт пока готовится.
        </p>
      </div>
    </article>
  );
}

function ProductSkeleton() {
  return (
    <div role="status" className="grid gap-6 md:grid-cols-2 md:gap-14">
      <span className="sr-only">Загружаем товар</span>
      <div className="-mx-4.5 aspect-square animate-pulse bg-surface md:mx-0 md:rounded-cover" />
      <div className="animate-pulse md:pt-14">
        <div className="h-10 w-2/3 rounded-md bg-surface" />
        <div className="mt-6 h-12 w-1/2 rounded-md bg-surface" />
      </div>
    </div>
  );
}
