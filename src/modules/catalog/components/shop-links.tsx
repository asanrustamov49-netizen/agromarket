import Image from "next/image";
import Link from "next/link";
import { formatCount } from "@/lib/format/plural";
import { photoUrl } from "@/modules/products/photo-url";
import type { ShopSummary } from "../server/summary";

/** Магазины узнают по товарам. На телефоне ряд листается вбок. */
export function ShopLinks({ shops }: { shops: ShopSummary[] }) {
  return (
    <ul className="flex snap-x [scrollbar-width:none] gap-3 max-md:-mx-4 max-md:scroll-px-4 max-md:overflow-x-auto max-md:px-4 md:grid md:grid-cols-2 md:gap-4 xl:grid-cols-3 [&::-webkit-scrollbar]:hidden">
      {shops.map(({ id, name, region, count, photos }) => (
        <li key={id} className="grid snap-start max-md:w-66 max-md:shrink-0">
          <Link
            href={`/sellers/${id}`}
            className="panel flex flex-col gap-4 p-4 transition-colors hover:border-border-strong md:p-5"
          >
            <span className="flex gap-2">
              {photos.map((key) => (
                <Image
                  key={key}
                  src={photoUrl(key)}
                  alt=""
                  width={128}
                  height={128}
                  className="size-16 rounded-control bg-surface object-cover"
                />
              ))}
            </span>
            <span className="leading-snug">
              <span className="block font-medium wrap-anywhere">{name}</span>
              <span className="mt-0.5 flex flex-wrap justify-between gap-x-4 text-base text-muted">
                <span>{region}</span>
                <span>
                  {formatCount(count, ["товар", "товара", "товаров"])}
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
