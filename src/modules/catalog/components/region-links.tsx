import Link from "next/link";
import { formatCount } from "@/lib/format/plural";
import { catalogHref } from "../listing-params";
import type { RegionSummary } from "../server/summary";

export function RegionLinks({ regions }: { regions: RegionSummary[] }) {
  return (
    <ul className="grid gap-x-8 md:grid-cols-2">
      {regions.map(({ code, name, count }) => (
        <li key={code} className="border-b border-border">
          <Link
            href={catalogHref({ region: code })}
            className="flex min-h-13 items-center justify-between gap-4 font-medium transition-colors hover:text-primary"
          >
            {name}
            <span className="shrink-0 text-sm font-normal text-muted">
              {formatCount(count, ["товар", "товара", "товаров"])}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
