import Link from "next/link";
import { formatSom } from "@/lib/format/money";
import { units } from "@/modules/products/units";
import type { ListedProduct } from "../server/listing";

const boardStyles =
  "on-primary flex flex-col rounded-cover bg-primary-deep p-2.5 text-white md:p-4";

/** Табло, как на базаре: цены настоящих товаров, строка ведёт на товар. */
export function PriceBoard({ products }: { products: ListedProduct[] }) {
  return (
    <section
      data-tour="prices"
      aria-labelledby="price-board"
      className={boardStyles}
    >
      <div className="flex items-baseline justify-between gap-4 px-3 pt-2 pb-1 md:pt-3 md:pb-2">
        <h2 id="price-board" className="text-2xl">
          Цены сейчас
        </h2>
        <Link
          href="/catalog"
          className="flex min-h-11 items-center font-medium text-accent underline-offset-4 hover:underline"
        >
          Все цены
        </Link>
      </div>
      <ul className="flex flex-1 flex-col justify-between">
        {products.map(({ id, name, region, price, unit }) => (
          <li key={id} className="max-md:nth-[n+6]:hidden">
            <Link
              href={`/product/${id}`}
              className="flex min-h-12 items-center gap-4 rounded-control px-3 py-1.5 transition-colors hover:bg-white/8 active:bg-white/14"
            >
              <span className="min-w-0 flex-1 leading-tight">
                <span className="line-clamp-1 font-medium">{name}</span>
                <span className="block text-sm text-on-deep">{region}</span>
              </span>
              <span className="shrink-0 text-base text-on-deep">
                <span className="text-xl font-semibold text-accent tabular-nums">
                  {formatSom(price)}
                </span>{" "}
                сом/{units[unit].label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PriceBoardSkeleton() {
  return (
    <div role="status" className={`min-h-86 md:min-h-108 ${boardStyles}`}>
      <span className="sr-only">Загружаем цены</span>
    </div>
  );
}
