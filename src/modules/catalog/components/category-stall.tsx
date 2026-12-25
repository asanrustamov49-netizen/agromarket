import Image from "next/image";
import Link from "next/link";
import { formatSom } from "@/lib/format/money";
import { formatCount } from "@/lib/format/plural";
import { categoryPhoto } from "@/modules/categories/photos";
import { units } from "@/modules/products/units";
import { catalogHref } from "../listing-params";
import { categoryColor } from "../category-colors";
import type { CategorySummary } from "../server/summary";

const gridStyles =
  "grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 xl:grid-cols-6";
const tileStyles = "min-h-22 rounded-photo md:min-h-32";

export function CategoryStall({
  categories,
}: {
  categories: CategorySummary[];
}) {
  return (
    <ul className={gridStyles}>
      {categories.map(({ slug, name, count, price, unit }) => (
        <li key={slug} className="grid">
          <Link
            href={catalogHref({ category: slug })}
            className={`crate flex flex-col justify-between gap-2 overflow-hidden pt-3.5 pl-3.5 md:pt-4 md:pl-4 ${tileStyles} ${categoryColor(slug)}`}
          >
            <span className="pr-3 text-lg leading-tight font-medium">
              {name}
            </span>
            <span className="flex items-end justify-between gap-2">
              <span className="min-w-0 pb-3.5 text-base leading-snug md:pb-4">
                {price && unit ? (
                  <>
                    <span className="block max-md:hidden">
                      {formatCount(count, ["товар", "товара", "товаров"])}
                    </span>
                    от {formatSom(price)}{" "}
                    <span className="whitespace-nowrap max-md:block">
                      сом/{units[unit].label}
                    </span>
                  </>
                ) : (
                  "Пока пусто"
                )}
              </span>
              {/* Фото стоит в углу плитки, напротив цены. */}
              <Image
                src={categoryPhoto(slug)}
                alt=""
                width={160}
                height={160}
                sizes="(min-width: 768px) 72px, 52px"
                className="size-13 shrink-0 rounded-tl-photo object-cover md:size-18"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CategoryStallSkeleton() {
  return (
    <div aria-hidden="true" className={gridStyles}>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className={`animate-pulse bg-surface ${tileStyles}`} />
      ))}
    </div>
  );
}
