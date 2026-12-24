import Image from "next/image";
import Link from "next/link";
import { categoryPhoto } from "@/modules/categories/photos";
import type { Category } from "@/modules/categories/types";

type CategoryLinksProps = { categories: Category[]; current?: string };

/** На телефоне ряд листается вбок, на компьютере помещается целиком. */
export function CategoryLinks({ categories, current }: CategoryLinksProps) {
  return (
    <ul className="-mx-4.5 flex [scrollbar-width:none] gap-3 overflow-x-auto px-4.5 py-1 md:mx-0 md:grid md:grid-cols-6 md:gap-6 md:px-0">
      {categories.map(({ slug, name }) => {
        const isCurrent = slug === current;
        return (
          <li key={slug} className="w-26 shrink-0 md:w-auto">
            <Link
              // Повторное нажатие на выбранную категорию снимает её.
              href={isCurrent ? "/catalog" : `/catalog?category=${slug}`}
              aria-current={isCurrent ? "true" : undefined}
              className="group block rounded-photo leading-tight font-medium aria-[current=true]:text-primary"
            >
              <span
                className={`relative mb-2.5 block aspect-square overflow-hidden rounded-photo bg-surface ${isCurrent ? "outline-3 outline-offset-2 outline-primary" : ""}`}
              >
                <Image
                  src={categoryPhoto(slug)}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 190px, 104px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </span>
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
    <div
      aria-hidden="true"
      className="flex gap-3 overflow-hidden py-1 md:grid md:grid-cols-6 md:gap-6"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="w-26 shrink-0 animate-pulse md:w-auto">
          <div className="aspect-square rounded-photo bg-surface" />
          <div className="mt-2.5 h-5 w-3/4 rounded-md bg-surface" />
        </div>
      ))}
    </div>
  );
}
