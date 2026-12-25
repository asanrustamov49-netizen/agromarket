"use client";

import Link from "next/link";
import { useState } from "react";
import { useSaveForm } from "@/components/shared/use-save-form";
import { Button, buttonStyles } from "@/components/ui/button";
import { minQuantity } from "@/modules/products/availability";
import type { ProductForSale } from "@/modules/products/types";
import { toInput } from "@/modules/products/units";
import { submitCartItem } from "../actions";
import { QuantityInput } from "./quantity-input";

type AddToCartProps = { product: ProductForSale; inCart?: string };

export function AddToCart({ product, inCart }: AddToCartProps) {
  const { formProps, pending, errorOf } = useSaveForm(
    submitCartItem.bind(null, product.productId),
  );
  const min = minQuantity(product);
  const [value, setValue] = useState(toInput(inCart ?? min));
  const error = errorOf("quantity");
  const isSaved = inCart !== undefined && value === toInput(inCart);

  return (
    <form {...formProps} noValidate className="mt-7 flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <QuantityInput
          label={product.name}
          unit={product.unit}
          min={min}
          max={product.stock}
          value={value}
          invalid={Boolean(error)}
          onChange={setValue}
        />
        {isSaved ? (
          <Link href="/cart" className={`${buttonStyles()} max-md:w-full`}>
            Перейти в корзину
          </Link>
        ) : (
          <Button type="submit" pending={pending}>
            {pending ? "Сохраняем…" : inCart ? "Изменить" : "В корзину"}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <p role="status" className="text-muted">
        {isSaved && "Товар в корзине."}
      </p>
    </form>
  );
}
