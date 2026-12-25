import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { CatalogFilters } from "@/modules/catalog/components/catalog-filters";
import {
  CategoryLinks,
  CategoryLinksSkeleton,
} from "@/modules/catalog/components/category-links";
import { ListingResults } from "@/modules/catalog/components/listing-results";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { ProductGridSkeleton } from "@/modules/catalog/components/product-grid";
import {
  catalogHref,
  PAGE_SIZE,
  parseListing,
} from "@/modules/catalog/listing-params";
import { listProducts } from "@/modules/catalog/server/listing";
import { listOpenCategories } from "@/modules/categories/server/categories";
import { listRegions } from "@/modules/users/server/regions";

type Props = Pick<PageProps<"/catalog">, "searchParams">;

/** Поиск, сортировка и фильтры — та же выдача, поэтому в поиске остаётся адрес категории. */
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { category: slug } = parseListing(await searchParams);
  const category = (await listOpenCategories()).find(
    (open) => open.slug === slug,
  );
  return {
    title: category?.name ?? "Каталог",
    description: `${category?.name ?? "Овощи, фрукты, мёд, орехи и зерно"} от фермеров Кыргызстана: цены, наличие и область продавца.`,
    alternates: { canonical: catalogHref({ category: category?.slug }) },
  };
}

export default function CatalogPage({ searchParams }: Props) {
  return (
    <div className="page-width pt-3 md:pt-6">
      <h1 className="mb-3 text-3xl md:mb-5 md:text-4xl">Каталог</h1>
      <Suspense
        fallback={
          <>
            <CategoryLinksSkeleton />
            <div className="mt-4 mb-8 h-11 rounded-control bg-surface md:h-21 md:w-120" />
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
  const params = parseListing(await searchParams);
  const { search, category, region, price, inStock, pages } = params;
  const isFiltered = Boolean(search || category || region || price || inStock);

  const [categories, regions, products] = await Promise.all([
    listOpenCategories(),
    listRegions(),
    listProducts({ ...params, limit: pages * PAGE_SIZE + 1 }),
  ]);

  const isShort = isFiltered && products.length <= 4;

  return (
    <>
      <CategoryLinks categories={categories} params={params} />
      <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 md:mb-8">
        <CatalogFilters params={params} regions={regions} />
        {isFiltered && (
          <p className="flex flex-wrap items-center gap-x-4 wrap-anywhere">
            {search && <span>По запросу «{search}»</span>}
            <Link
              href="/catalog"
              className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
            >
              Сбросить фильтры
            </Link>
          </p>
        )}
      </div>
      <ListingResults
        products={products}
        pages={pages}
        moreHref={catalogHref({ ...params, pages: pages + 1 })}
        empty={isFiltered ? <NothingFound /> : <NothingYet />}
      />
      {isShort && (
        <ProductShelf
          title="Посмотрите ещё"
          exclude={products.map(({ id }) => id)}
        />
      )}
    </>
  );
}

function NothingFound() {
  return (
    <StatusMessage
      title="Ничего не нашли"
      description="Попробуйте другое слово или уберите часть фильтров."
      action={
        <Link href="/catalog" className={buttonStyles()}>
          Показать все
        </Link>
      }
    />
  );
}

function NothingYet() {
  return (
    <StatusMessage
      title="Здесь скоро будут продукты"
      description="Первые фермеры ещё не выставили товар. Если вы выращиваете сами, начните первым."
      action={
        <Link href="/seller" className={buttonStyles()}>
          Начать продавать
        </Link>
      }
    />
  );
}
