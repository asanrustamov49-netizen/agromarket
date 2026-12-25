import Image from "next/image";
import Link from "next/link";
import { categoryPhoto } from "@/modules/categories/photos";
import type { Category } from "@/modules/categories/types";
import { catalogHref, type ListingParams } from "../listing-params";

type CategoryLinksProps = {
  categories: Category[];
  /** Остальные фильтры при смене категории сохраняются. */
  params?: Partial<ListingParams>;
};

const rowStyles =
  "-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden";

/** Невысокий ряд: товары видны сразу под ним. На телефоне листается вбок. */
export function CategoryLinks({ categories, params = {} }: CategoryLinksProps) {
  return (
    <ul data-tour="catalog-categories" className={rowStyles}>
      {categories.map(({ slug, name }) => {
        const isCurrent = slug === params.category;
        return (
          <li
            key={slug}
            // На телефоне выбранная категория не должна остаться за краем.
            className={`shrink-0 ${isCurrent ? "max-md:order-first" : ""}`}
          >
            <Link
              // Повторное нажатие на выбранную категорию снимает её.
              href={catalogHref({
                ...params,
                category: isCurrent ? "" : slug,
                pages: 1,
              })}
              aria-current={isCurrent ? "true" : undefined}
              className="flex min-h-11 items-center gap-2 rounded-control border border-border bg-background py-1 pr-3.5 pl-1 font-medium whitespace-nowrap transition-colors hover:border-border-strong aria-[current=true]:border-primary aria-[current=true]:bg-tint aria-[current=true]:text-primary-deep"
            >
              <Image
                src={categoryPhoto(slug)}
                alt=""
                width={88}
                height={88}
                className="size-9 rounded-[0.4375rem] object-cover"
              />
              {name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CategoryLinksSkeleton() {
  return (
    <div aria-hidden="true" className={rowStyles}>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="h-11 w-36 shrink-0 animate-pulse rounded-control bg-surface"
        />
      ))}
    </div>
  );
}
