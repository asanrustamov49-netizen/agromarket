"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { buttonStyles, Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SelectField } from "@/components/ui/select-field";
import { Sheet } from "@/components/ui/sheet";
import type { Region } from "@/modules/users/types";
import {
  catalogHref,
  parseListing,
  priceBands,
  sorts,
  type ListingParams,
} from "../listing-params";

type CatalogFiltersProps = { params: ListingParams; regions: Region[] };

const defaultSort = parseListing({}).sort;

/**
 * Списки применяются сразу, без отдельной кнопки. На телефоне они спрятаны
 * в окно, чтобы товары были видны без прокрутки.
 */
export function CatalogFilters({ params, regions }: CatalogFiltersProps) {
  const router = useRouter();
  const [current, setCurrent] = useOptimistic(params);
  const [isOpen, setIsOpen] = useState(false);
  const { region, price, sort, inStock } = current;
  const chosen = [region, price, sort !== defaultSort].filter(Boolean).length;

  function apply(change: Partial<ListingParams>) {
    const next = { ...current, ...change, pages: 1 };
    startTransition(() => {
      setCurrent(next);
      router.push(catalogHref(next), { scroll: false });
    });
  }

  const selects = (
    <>
      <SelectField
        label="Область"
        value={region}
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
        value={price}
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
        value={sort}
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
    </>
  );

  return (
    <div
      data-tour="filters"
      className="flex w-full items-center gap-4 md:grid md:grid-cols-[repeat(3,minmax(0,14rem))_auto] md:items-end md:gap-3"
    >
      <div className="contents max-md:hidden">{selects}</div>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={`${buttonStyles("outline")} flex-1 md:hidden`}
      >
        <Icon name="filter" />
        {chosen > 0 ? `Фильтры: ${chosen}` : "Фильтры"}
      </button>
      <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-2.5 rounded-control px-1 md:px-3">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(event) => apply({ inStock: event.target.checked })}
          className="size-5 shrink-0 accent-primary"
        />
        В наличии
      </label>
      {isOpen && (
        <Sheet title="Фильтры" onClose={() => setIsOpen(false)}>
          <div className="grid gap-4">
            {selects}
            <Button data-close>Показать товары</Button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
