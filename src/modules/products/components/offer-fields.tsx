"use client";

import { TextField } from "@/components/ui/text-field";
import { units, type Unit } from "../units";

type OfferFieldsProps = {
  unit: Unit;
  price?: string;
  stock?: string;
  errorOf: (field: string) => string | undefined;
};

/** Цена и остаток: одинаковые при добавлении и при быстром изменении. */
export function OfferFields({ unit, price, stock, errorOf }: OfferFieldsProps) {
  const { label } = units[unit];
  const priceQuestion = errorOf("priceConfirmed");

  return (
    <>
      <TextField
        label={`Цена за 1 ${label}`}
        name="price"
        inputMode="decimal"
        autoComplete="off"
        suffix="сом"
        defaultValue={price}
        error={errorOf("price") ?? priceQuestion}
        required
      />
      {priceQuestion && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input
            type="checkbox"
            name="priceConfirmed"
            className="size-6 accent-primary"
          />
          Цена верная
        </label>
      )}
      <TextField
        label="Сколько есть"
        name="stock"
        inputMode="decimal"
        autoComplete="off"
        suffix={label}
        defaultValue={stock}
        error={errorOf("stock")}
        required
      />
    </>
  );
}
