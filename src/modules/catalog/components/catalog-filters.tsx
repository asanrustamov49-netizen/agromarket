"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { SelectField } from "@/components/ui/select-field";
import type { Region } from "@/modules/users/types";
import {
  catalogHref,
  parseListing,
  priceBands,
  sorts,
  type ListingParams,
} from "../listing-params";

type CatalogFiltersProps = { params: ListingParams; regions: Region[] };

/** Списки применяются сразу, без отдельной кнопки. */
export function CatalogFilters({ params, regions }: CatalogFiltersProps) {
  const router = useRouter();
  const [current, setCurrent] = useOptimistic(params);

  function apply(change: Partial<ListingParams>) {
    const next = { ...current, ...change, pages: 1 };
    startTransition(() => {
      setCurrent(next);
      router.push(catalogHref(next), { scroll: false });
    });
  }

  return (
    <div
      data-tour="filters"
      className="grid w-full grid-cols-2 items-end gap-3 md:grid-cols-[repeat(3,minmax(0,14rem))_auto]"
    >
      <SelectField
        label="Область"
        value={current.region}
        onChange={(event) => apply({ region: event.target.value })}
      >
        <option value="">Все области</option>
        {regions.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Цена"
        value={current.price}
        onChange={(event) =>
          apply({ price: parseListing({ price: event.target.value }).price })
        }
      >
        <option value="">Любая</option>
        {Object.entries(priceBands).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Сначала"
        value={current.sort}
        onChange={(event) =>
          apply({ sort: parseListing({ sort: event.target.value }).sort })
        }
      >
        {Object.entries(sorts).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-control px-1 md:px-3">
        <input
          type="checkbox"
          checked={current.inStock}
          onChange={(event) => apply({ inStock: event.target.checked })}
          className="size-5 shrink-0 accent-primary"
        />
        В наличии
      </label>
    </div>
  );
}
