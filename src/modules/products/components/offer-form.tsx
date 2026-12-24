"use client";

import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { submitOffer } from "../actions";
import type { OwnProduct } from "../types";
import { OfferFields } from "./offer-fields";

/** 120.00 → 120, 95.50 → 95,5: так, как число написал бы человек. */
const toInput = (value: string) => String(Number(value)).replace(".", ",");

export function OfferForm({ product }: { product: OwnProduct }) {
  const { onSubmit, pending, saved, errorOf } = useSaveForm(
    submitOffer.bind(null, product.id),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <OfferFields
        unit={product.unit}
        price={toInput(product.price)}
        stock={toInput(product.stock)}
        errorOf={errorOf}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" pending={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </Button>
        <p role="status" className="text-muted">
          {saved && !pending && "Сохранено"}
        </p>
      </div>
    </form>
  );
}
