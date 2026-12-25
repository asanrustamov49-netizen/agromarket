import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { StructuredData } from "@/components/shared/structured-data";
import { siteConfig } from "@/config/site";
import { siteUrl } from "@/lib/env/site-url";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import {
  CategoryStall,
  CategoryStallSkeleton,
} from "@/modules/catalog/components/category-stall";
import {
  PriceBoard,
  PriceBoardSkeleton,
} from "@/modules/catalog/components/price-board";
import { ProductGridSkeleton } from "@/modules/catalog/components/product-grid";
import { ProductList } from "@/modules/catalog/components/product-list";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { RegionLinks } from "@/modules/catalog/components/region-links";
import { ShopLinks } from "@/modules/catalog/components/shop-links";
import { catalogHref } from "@/modules/catalog/listing-params";
import { listProducts } from "@/modules/catalog/server/listing";
import {
  summarizeCategories,
  summarizeRegions,
  summarizeShops,
} from "@/modules/catalog/server/summary";
import { FEATURED_LIMIT, fullRows } from "@/modules/products/featured";
import { Banner } from "./home-banner";
import { OrderSteps, Questions, SellInvitation } from "./home-guide";

const BOARD_ROWS = 7;
const SHOPS = 6;

/** На телефоне остаются продукты и цены, пояснения показываем на широком экране. */
const siteData = {
  "@type": "WebSite",
  name: siteConfig.name,
  description: siteConfig.description,
  inLanguage: "ru",
  url: siteUrl.href,
};

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <StructuredData data={siteData} />
      <div className="page-width grid gap-2.5 pt-2.5 md:gap-4 md:pt-4 lg:grid-cols-[7fr_5fr]">
        <Welcome />
        <div className="grid max-lg:hidden">
          <Suspense fallback={<PriceBoardSkeleton />}>
            <Prices />
          </Suspense>
        </div>
      </div>
      <section aria-label="Категории" className="page-width pt-2.5 md:pt-4">
        <div data-tour="categories">
          <Suspense fallback={<CategoryStallSkeleton />}>
            <Categories />
          </Suspense>
        </div>
      </section>
      <Suspense
        fallback={
          <div className="page-width pt-8 md:pt-12">
            <ProductGridSkeleton />
          </div>
        }
      >
        <Popular />
      </Suspense>
      <Banner />
      <div className="page-width">
        <Suspense>
          <Vegetables />
        </Suspense>
      </div>
      <Suspense>
        <Shops />
      </Suspense>
      <div className="page-width pt-8 md:pt-12 lg:hidden">
        <Suspense fallback={<PriceBoardSkeleton />}>
          <Prices />
        </Suspense>
      </div>
      <OrderSteps />
      <Suspense>
        <Regions />
      </Suspense>
      <SellInvitation />
      <Questions />
    </>
  );
}

function Welcome() {
  return (
    <section className="relative isolate flex flex-col justify-end overflow-hidden rounded-cover bg-accent p-5 md:min-h-88 md:p-8 lg:p-10">
      {/* Листья из логотипа: рыночная палатка во всю высоту. */}
      <svg
        viewBox="0 0 48 46"
        aria-hidden="true"
        className="absolute -top-6 -right-10 -z-10 h-[125%] fill-accent-deep/45 md:-top-10 md:right-0 md:h-[118%]"
      >
        <path d="M23 3C9 11 1 27 4 45 17 41 24 27 23 3Z" />
        <path d="M25 3C39 11 47 27 44 45 31 41 24 27 25 3Z" />
      </svg>
      <h1 className="max-w-[11ch] text-[1.875rem] leading-[1.08] md:text-7xl xl:text-[3.75rem]">
        Продукты напрямую от фермеров
      </h1>
      <p className="mt-2.5 max-w-md md:mt-4 md:text-xl">
        Закажите здесь, заберите сами и заплатите фермеру при получении.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 max-md:hidden">
        <Link href="/catalog" className={buttonStyles()}>
          Выбрать продукты
        </Link>
        <Link href="/seller" className={buttonStyles("outline")}>
          Продать урожай
        </Link>
      </div>
    </section>
  );
}

async function Prices() {
  await connection();
  return (
    <PriceBoard
      products={await listProducts({ inStock: true, limit: BOARD_ROWS })}
    />
  );
}

async function Categories() {
  await connection();
  return <CategoryStall categories={await summarizeCategories()} />;
}

async function Popular() {
  await connection();
  const chosen = await listProducts({
    isFeatured: true,
    inStock: true,
    limit: FEATURED_LIMIT,
  });
  const products = chosen.slice(0, fullRows(chosen.length));
  if (products.length === 0) return null;

  return (
    <section className="page-width pt-8 md:pt-12">
      <div className="mb-3 flex items-baseline justify-between gap-4 md:mb-4">
        <h2 className="text-2xl md:text-4xl">Популярное</h2>
        <Link
          href="/catalog"
          className="flex min-h-11 shrink-0 items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          Все продукты
        </Link>
      </div>
      <ProductList products={products} />
    </section>
  );
}

/** Популярное уже показано выше и здесь не повторяется. */
async function Vegetables() {
  await connection();
  const popular = await listProducts({
    isFeatured: true,
    limit: FEATURED_LIMIT,
  });
  return (
    <ProductShelf
      title="Овощи"
      filters={[{ category: "vegetables" }]}
      exclude={popular.map(({ id }) => id)}
      href={catalogHref({ category: "vegetables" })}
      linkLabel="Все овощи"
    />
  );
}

async function Shops() {
  await connection();
  const shops = await summarizeShops(SHOPS);
  if (shops.length === 0) return null;

  return (
    <section className="page-width pt-8 md:pt-12">
      <h2 className="mb-3 text-2xl md:mb-5 md:text-4xl">Магазины фермеров</h2>
      <ShopLinks shops={shops} />
    </section>
  );
}

async function Regions() {
  await connection();
  const regions = await summarizeRegions();
  if (regions.length === 0) return null;

  return (
    <section className="page-width grid grid-cols-[2fr_3fr] gap-8 pt-12 max-md:hidden">
      <div>
        <h2 className="text-4xl">Что растёт рядом</h2>
        <p className="mt-3 max-w-xs text-muted">
          Забирать придётся самим, поэтому начните со своей области.
        </p>
      </div>
      <RegionLinks regions={regions} />
    </section>
  );
}
