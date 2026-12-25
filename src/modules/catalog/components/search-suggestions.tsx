import Image from "next/image";
import Link from "next/link";
import { formatSom } from "@/lib/format/money";
import { formatCount } from "@/lib/format/plural";
import { categoryPhoto } from "@/modules/categories/photos";
import { catalogHref } from "../listing-params";
import type { Suggestions } from "../suggestions";

type SearchSuggestionsProps = {
  query: string;
  found?: Suggestions;
  hasFailed: boolean;
};

const rowStyles =
  "flex min-h-11 items-center gap-3 rounded-control px-2 transition-colors hover:bg-canvas";
const titleStyles = "px-2 pt-2 pb-1 text-sm text-muted";

export function SearchSuggestions({
  query,
  found,
  hasFailed,
}: SearchSuggestionsProps) {
  if (hasFailed) {
    return (
      <p role="alert" className="p-2 text-muted">
        Подсказки не загрузились. Нажмите Enter, и поиск откроется в каталоге.
      </p>
    );
  }
  if (!found) {
    return (
      <p role="status" className="p-2 text-muted">
        Загружаем подсказки…
      </p>
    );
  }

  const { categories, products } = found;
  if (categories.length === 0 && products.length === 0) {
    return (
      <p role="status" className="p-2 text-muted">
        Ничего не нашли. Попробуйте другое слово, например «яблоки».
      </p>
    );
  }

  return (
    <>
      <p className={titleStyles}>
        {query ? "Искать в категории" : "Категории"}
      </p>
      <ul className="grid sm:grid-cols-2">
        {categories.map(({ slug, name, count }) => (
          <li key={slug}>
            <Link
              href={catalogHref({ search: query, category: slug })}
              className={`${rowStyles} py-1`}
            >
              <Image
                src={categoryPhoto(slug)}
                alt=""
                width={96}
                height={96}
                className="size-12 shrink-0 rounded-lg bg-surface object-cover"
              />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span className="text-sm text-muted tabular-nums">
                <span className="sr-only">Товаров: </span>
                {count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {products.length > 0 && (
        <>
          <p className={`mt-2 ${titleStyles}`}>
            {query ? "Продукты" : "Популярное"}
          </p>
          <ul>
            {products.map(({ id, name, region, price, unit, photo }) => (
              <li key={id}>
                <Link href={`/product/${id}`} className={`${rowStyles} py-1.5`}>
                  <Image
                    src={photo}
                    alt=""
                    width={80}
                    height={80}
                    className="size-10 shrink-0 rounded-lg bg-surface object-cover"
                  />
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate font-medium">{name}</span>
                    <span className="block truncate text-sm text-muted">
                      {region}
                    </span>
                  </span>
                  <span className="shrink-0 text-base text-muted">
                    <span className="font-medium text-foreground tabular-nums">
                      {formatSom(price)}
                    </span>{" "}
                    сом/{unit}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {query && (
        <Link
          href={catalogHref({ search: query })}
          className={`${rowStyles} mt-1 font-medium text-primary`}
        >
          Показать{" "}
          {formatCount(
            categories.reduce((sum, { count }) => sum + count, 0),
            ["товар", "товара", "товаров"],
          )}{" "}
          в каталоге
        </Link>
      )}
    </>
  );
}
