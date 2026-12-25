import Link from "next/link";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button";
import { MAX_PAGES, PAGE_SIZE } from "../listing-params";
import type { ListedProduct } from "../server/listing";
import { ProductList } from "./product-list";

/** Верхний ряд на телефоне: его фото грузятся раньше остальных. */
const FIRST_SCREEN = 2;

type ListingResultsProps = {
  /** На один товар больше, чем показываем: он говорит, что есть продолжение. */
  products: ListedProduct[];
  pages: number;
  moreHref: string;
  empty: ReactNode;
};

export function ListingResults({
  products,
  pages,
  moreHref,
  empty,
}: ListingResultsProps) {
  const visible = products.slice(0, pages * PAGE_SIZE);
  if (visible.length === 0) return empty;

  return (
    <>
      <h2 className="sr-only">Товары</h2>
      <ProductList products={visible} eagerCount={FIRST_SCREEN} />
      {products.length > visible.length && pages < MAX_PAGES && (
        <Link
          href={moreHref}
          scroll={false}
          className={`mt-10 w-full md:w-auto ${buttonStyles("soft")}`}
        >
          Показать ещё
        </Link>
      )}
    </>
  );
}
