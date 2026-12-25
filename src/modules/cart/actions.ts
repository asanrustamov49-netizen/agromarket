"use server";

import { refresh } from "next/cache";
import type { FormState } from "@/components/shared/form-state";
import { requireUser } from "@/modules/auth/server/current-user";
import { amountSchema, productIdSchema } from "@/modules/products/schemas";
import { removeCartItems, saveCartItem } from "./server/cart";

export async function submitCartItem(
  productId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const { id } = await requireUser();
  const quantity = amountSchema.safeParse(form.get("quantity"));
  if (!quantity.success) {
    return { errors: { quantity: ["Укажите количество цифрами"] } };
  }

  const problem = await saveCartItem(
    id,
    productIdSchema.parse(productId),
    quantity.data,
  );
  refresh();
  return problem ? { errors: { quantity: [problem] } } : { saved: true };
}

export async function removeFromCart(productId: string): Promise<void> {
  const { id } = await requireUser();
  await removeCartItems(id, [productIdSchema.parse(productId)]);
  refresh();
}
