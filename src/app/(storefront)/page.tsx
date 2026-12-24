import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import {
  CategoryLinks,
  CategoryLinksSkeleton,
} from "@/modules/catalog/components/category-links";
import { ProductGridSkeleton } from "@/modules/catalog/components/product-grid";
import { ProductList } from "@/modules/catalog/components/product-list";
import { listProducts } from "@/modules/catalog/server/listing";
import { listOpenCategories } from "@/modules/categories/server/categories";

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="page-width pt-11 md:pt-20">
        <h2 className="mb-5 text-2xl md:mb-8 md:text-4xl">Что вы ищете?</h2>
        <Suspense fallback={<CategoryLinksSkeleton />}>
          <Categories />
        </Suspense>
      </section>
      <Suspense
        fallback={
          <div className="page-width pt-14 md:pt-24">
            <ProductGridSkeleton />
          </div>
        }
      >
        <FreshProducts />
      </Suspense>
      <SellInvitation />
    </>
  );
}

function Hero() {
  return (
    <section className="relative">
      <div className="relative h-64 bg-surface md:h-[min(38rem,74vh)]">
        <Image
          src="/images/covers/market.jpg"
          alt="Прилавок с деревянными ящиками: зелень, морковь, свёкла, редис и капуста"
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="relative -mt-9 mr-7 rounded-tr-photo bg-background pt-5 pl-4.5 md:absolute md:-bottom-px md:left-0 md:m-0 md:rounded-tr-cover md:pt-10 md:pr-14 md:pl-[max(2rem,calc((100%-77.5rem)/2+2rem))]">
        <h1 className="text-[1.9rem] md:max-w-[11em] md:text-6xl">
          Продукты напрямую от фермеров
        </h1>
        <p className="mt-3 max-w-md text-muted md:text-xl">
          Фермеры Кыргызстана и покупатели на одной площадке.
        </p>
        <Link href="/catalog" className={`mt-6 ${buttonStyles()}`}>
          Смотреть продукты
        </Link>
      </div>
    </section>
  );
}

async function Categories() {
  await connection();
  return <CategoryLinks categories={await listOpenCategories()} />;
}

async function FreshProducts() {
  await connection();
  const products = await listProducts({ limit: 8 });
  if (products.length === 0) return null;

  return (
    <section className="page-width pt-14 md:pt-24">
      <div className="mb-5 flex items-baseline justify-between gap-4 md:mb-8">
        <h2 className="text-2xl md:text-4xl">Недавно добавили</h2>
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

function SellInvitation() {
  return (
    <section className="page-width pt-14 md:pt-24">
      <div className="relative overflow-hidden rounded-photo md:rounded-cover md:rounded-br-none">
        <div className="relative h-52 bg-surface md:h-112">
          <Image
            src="/images/covers/valley.jpg"
            alt="Горная долина с рекой"
            fill
            sizes="(min-width: 1240px) 1176px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="bg-tint p-6 md:absolute md:-right-px md:-bottom-px md:max-w-lg md:rounded-tl-cover md:bg-background md:p-0 md:pt-10 md:pl-12">
          <h2 className="text-2xl md:text-4xl">Выращиваете сами?</h2>
          <p className="mt-3 mb-6 text-muted md:text-xl">
            Откройте магазин за минуту. Чтобы продать товар, нужны фото, цена и
            количество.
          </p>
          <Link href="/seller" className={buttonStyles()}>
            Начать продавать
          </Link>
        </div>
      </div>
    </section>
  );
}
