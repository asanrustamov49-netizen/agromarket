import Link from "next/link";
import { listProducts, type ListingFilter } from "../server/listing";
import { ProductList } from "./product-list";

const size = 4;

type ProductShelfProps = {
  title: string;
  /** Откуда брать товары, по очереди, пока ряд не заполнится. */
  filters?: Omit<ListingFilter, "limit">[];
  /** Куда ведёт ссылка справа от заголовка. */
  href?: string;
  linkLabel?: string;
  /** Товары, которые человек уже видит на странице. */
  exclude?: string[];
};

/** Один ряд товаров под основным содержимым. Пустой ряд не показывается. */
export async function ProductShelf({
  title,
  filters = [{}],
  exclude = [],
  href = "/catalog",
  linkLabel = "Все продукты",
}: ProductShelfProps) {
  const found = await Promise.all(
    filters.map((filter) =>
      listProducts({ ...filter, limit: size + exclude.length }),
    ),
  );
  const unique = new Map(found.flat().map((product) => [product.id, product]));
  const products = [...unique.values()]
    .filter(({ id, isAvailable }) => isAvailable && !exclude.includes(id))
    .slice(0, size);
  if (products.length === 0) return null;

  return (
    <section className="pt-8 md:pt-12">
      <div className="mb-3 flex items-baseline justify-between gap-4 md:mb-4">
        <h2 className="text-2xl wrap-anywhere md:text-3xl">{title}</h2>
        <Link
          href={href}
          className="flex min-h-11 shrink-0 items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          {linkLabel}
        </Link>
      </div>
      <ProductList products={products} />
    </section>
  );
}
