import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { fieldControlStyles } from "@/components/ui/field";
import { StatusMessage } from "@/components/ui/status-message";
import {
  CategoryLinks,
  CategoryLinksSkeleton,
} from "@/modules/catalog/components/category-links";
import { ProductGridSkeleton } from "@/modules/catalog/components/product-grid";
import { ProductList } from "@/modules/catalog/components/product-list";
import { listProducts } from "@/modules/catalog/server/listing";
import { listOpenCategories } from "@/modules/categories/server/categories";

export const metadata: Metadata = { title: "Каталог" };

const PAGE_SIZE = 24;
const MAX_PAGES = 20;

type Props = Pick<PageProps<"/catalog">, "searchParams">;

const single = (value: string | string[] | undefined) =>
  typeof value === "string" ? value.trim().slice(0, 60) : "";

export default function CatalogPage({ searchParams }: Props) {
  return (
    <div className="page-width pt-6 md:pt-14">
      <h1 className="mb-5 text-3xl md:mb-8 md:text-5xl">Каталог</h1>
      <Suspense
        fallback={
          <>
            <div className="mb-8 h-13 rounded-control bg-surface md:max-w-xl" />
            <CategoryLinksSkeleton />
            <div className="pt-10">
              <ProductGridSkeleton count={8} />
            </div>
          </>
        }
      >
        <Catalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Catalog({ searchParams }: Props) {
  const params = await searchParams;
  const search = single(params.search);
  const category = single(params.category);
  const pages = Math.min(
    Math.max(Number.parseInt(single(params.pages), 10) || 1, 1),
    MAX_PAGES,
  );

  const [categories, products] = await Promise.all([
    listOpenCategories(),
    // Один лишний товар показывает, есть ли продолжение.
    listProducts({ search, category, limit: pages * PAGE_SIZE + 1 }),
  ]);
  const visible = products.slice(0, pages * PAGE_SIZE);
  const hasMore = products.length > visible.length && pages < MAX_PAGES;

  return (
    <>
      <Form action="/catalog" className="mb-8 flex gap-2 md:max-w-xl">
        <input
          key={search}
          type="search"
          name="search"
          aria-label="Найти продукт"
          placeholder="Найти продукт"
          defaultValue={search}
          maxLength={60}
          className={fieldControlStyles}
        />
        {category && <input type="hidden" name="category" value={category} />}
        <Button type="submit">Найти</Button>
      </Form>
      <CategoryLinks categories={categories} current={category} />
      <div className="pt-10 md:pt-14">
        {visible.length > 0 ? (
          <ProductList products={visible} />
        ) : search || category ? (
          <StatusMessage
            title="Ничего не нашли"
            description="Попробуйте другое слово или посмотрите все продукты."
            action={
              <Link href="/catalog" className={buttonStyles()}>
                Показать все
              </Link>
            }
          />
        ) : (
          <StatusMessage
            title="Здесь скоро будут продукты"
            description="Первые фермеры ещё не выставили товар. Если вы выращиваете сами, начните первым."
            action={
              <Link href="/seller" className={buttonStyles()}>
                Начать продавать
              </Link>
            }
          />
        )}
        {hasMore && (
          <Link
            href={`/catalog?${new URLSearchParams({
              ...(search && { search }),
              ...(category && { category }),
              pages: String(pages + 1),
            })}`}
            scroll={false}
            className={`mt-10 w-full md:w-auto ${buttonStyles("soft")}`}
          >
            Показать ещё
          </Link>
        )}
      </div>
    </>
  );
}
