"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { requireUser } from "@/modules/auth/server/current-user";
import { findShop } from "@/modules/sellers/server/shop";
import {
  amountSchema,
  detailsSchema,
  offerSchema,
  productIdSchema,
  productSchema,
  UNUSUAL_PRICE,
  complaintReasonSchema,
} from "./schemas";
import { addComplaint } from "./server/complaints";
import {
  createProduct,
  findOwnProduct,
  setPaused,
  updateDetails,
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

  const seenStock = amountSchema.safeParse(form.get("seenStock"));
  const updated =
    seenStock.success &&
    (await updateOffer(shop.id, product.id, result.data, seenStock.data));
  refresh();
  if (!updated) {
    return {
      errors: {
        stock: [
          "Остаток изменился, пока вы правили: возможно, пришёл заказ. Проверьте число и сохраните ещё раз.",
        ],
      },
    };
  }
  return { saved: true };
}

export async function submitDetails(
  id: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const shop = await requireShop();
  const product = await findOwnProduct(shop.id, productIdSchema.parse(id));
  if (!product) return { errors: { name: ["Товар не найден"] } };

  const result = await detailsSchema(product.unit).safeParseAsync(
    Object.fromEntries(form),
  );
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const outcome = await updateDetails(shop.id, product.id, result.data);
  if (outcome === "duplicate") {
    return { errors: { name: ["Товар с таким названием у вас уже есть."] } };
  }
  if (outcome === "not-found") return { errors: { name: ["Товар не найден"] } };
  redirect(`/seller/products/${product.id}`);
}

export async function submitComplaint(
  id: string,
  reason: string,
): Promise<FormState> {
  const user = await requireUser();
  const key = complaintReasonSchema.safeParse(reason);
  if (!key.success) return { errors: { reason: ["Выберите причину"] } };
  await addComplaint(user.id, productIdSchema.parse(id), key.data);
  return { saved: true };
}

export async function togglePaused(id: string, paused: boolean): Promise<void> {
  const shop = await requireShop();
  await setPaused(
    shop.id,
    productIdSchema.parse(id),
    z.boolean().parse(paused),
  );
  refresh();
}
