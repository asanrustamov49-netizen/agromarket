"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { canStorePhotos } from "@/lib/storage";
import { requireUser } from "@/modules/auth/server/current-user";
import { findShop } from "@/modules/sellers/server/shop";
import {
  offerSchema,
  productIdSchema,
  productSchema,
  UNUSUAL_PRICE,
} from "./schemas";
import {
  createProduct,
  findOwnProduct,
  setPaused,
  updateOffer,
} from "./server/products";

/** Магазин берётся из сессии: форма не может назвать чужой. */
async function requireShop() {
  const { id } = await requireUser();
  return (await findShop(id)) ?? redirect("/seller");
}

const needsPriceCheck = (price: string, form: FormData) =>
  Number(price) >= UNUSUAL_PRICE && form.get("priceConfirmed") !== "on";

const priceQuestion: FormState = {
  errors: { priceConfirmed: ["Проверьте, нет ли в цене лишних нулей."] },
};

export async function submitProduct(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const shop = await requireShop();
  if (!canStorePhotos) {
    return { errors: { photo: ["Загрузка фото пока не работает."] } };
  }
  const result = await productSchema.safeParseAsync({
    ...Object.fromEntries(form),
    photo: form.get("photo") ?? undefined,
  });
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }
  if (needsPriceCheck(result.data.price, form)) return priceQuestion;

  const created = await createProduct(shop.id, result.data);
  if ("problem" in created) {
    return created.problem === "duplicate"
      ? {
          errors: {
            name: [
              "Такой товар у вас уже есть. Измените его цену и остаток или уточните название.",
            ],
          },
        }
      : { errors: { categorySlug: ["Выберите категорию из списка"] } };
  }
  redirect(`/seller/products/${created.id}?added=1`);
}

export async function submitOffer(
  id: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const shop = await requireShop();
  const product = await findOwnProduct(shop.id, productIdSchema.parse(id));
  if (!product) return { errors: { price: ["Товар не найден"] } };

  const result = offerSchema(product.unit).safeParse(Object.fromEntries(form));
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }
  if (needsPriceCheck(result.data.price, form)) return priceQuestion;

  await updateOffer(shop.id, product.id, result.data);
  refresh();
  return { saved: true };
}

export async function togglePaused(id: string, paused: boolean): Promise<void> {
  const shop = await requireShop();
  await setPaused(shop.id, productIdSchema.parse(id), z.boolean().parse(paused));
  refresh();
}
