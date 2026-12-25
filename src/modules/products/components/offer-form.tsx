"use client";

import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { submitOffer } from "../actions";
import type { OwnProduct } from "../types";
import { formatAmount, toInput } from "../units";
import { OfferFields } from "./offer-fields";

export function OfferForm({ product }: { product: OwnProduct }) {
  const { formProps, pending, saved, errorOf } = useSaveForm(
    submitOffer.bind(null, product.id),
  );

  return (
    <form {...formProps} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="seenStock" value={product.stock} />
      <p className="text-muted">
        Сейчас в наличии: {formatAmount(product.stock, product.unit)}
      </p>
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
