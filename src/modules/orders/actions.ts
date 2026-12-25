"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { requireUser } from "@/modules/auth/server/current-user";
import { getPhone, updateProfile } from "@/modules/users/server/profile";
import { checkoutSchema, orderIdSchema } from "./schemas";
import { moveOrder } from "./server/move-order";
import { placeOrder } from "./server/place-order";
import { rejectReasons, withdrawReasons, type MoveName } from "./statuses";

function changedMessage(names: string[]): string {
  const what = names.length > 0 ? `: ${names.join(", ")}` : "";
  return `Цена или наличие изменились${what}. Проверьте сумму и нажмите «Заказать» ещё раз.`;
}

export async function submitOrder(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const user = await requireUser();
  // Имя и телефон спрашиваем один раз: известное берём из профиля.
  const savedPhone = await getPhone(user.id);
  const result = checkoutSchema.safeParse({
    ...Object.fromEntries(form),
    ...(user.name && { name: user.name }),
    ...(savedPhone && { phone: savedPhone }),
  });
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }
  if (!user.name || !savedPhone) await updateProfile(user.id, result.data);

  const order = await placeOrder(
    user.id,
    result.data,
    form.getAll("seen").map(String),
  );
  if ("changed" in order) {
    refresh();
    return { errors: { order: [changedMessage(order.changed)] } };
  }
  // Число у корзины в меню должно обнулиться.
  refresh();
  redirect(`/orders/${order.id}?placed=1`);
}

const moveSchema = z.enum(["accept", "prepare", "ready", "complete"]);
const reasonSchema = z.enum(
  Object.keys(rejectReasons) as (keyof typeof rejectReasons)[],
);

const withdrawReasonSchema = z.enum(
  Object.keys(withdrawReasons) as (keyof typeof withdrawReasons)[],
);

const outdated: FormState = {
  errors: { order: ["Заказ уже изменился. Посмотрите новый статус."] },
};

/** Чужой заказ и устаревшая кнопка отвечают одинаково. */
async function move(
  partId: string,
  name: MoveName,
  reason?: string,
): Promise<FormState> {
  const { id } = await requireUser();
  const moved = await moveOrder(id, orderIdSchema.parse(partId), name, reason);
  refresh();
  return moved ? { saved: true } : outdated;
}

export async function advanceOrder(
  partId: string,
  name: string,
): Promise<FormState> {
  return move(partId, moveSchema.parse(name));
}

export async function rejectOrder(
  partId: string,
  reason: string,
): Promise<FormState> {
  const key = reasonSchema.safeParse(reason);
  if (!key.success) return { errors: { reason: ["Выберите причину"] } };
  return move(partId, "reject", rejectReasons[key.data]);
}

/** Отмена уже принятого заказа. */
export async function withdrawOrder(
  partId: string,
  reason: string,
): Promise<FormState> {
  const key = withdrawReasonSchema.safeParse(reason);
  if (!key.success) return { errors: { reason: ["Выберите причину"] } };
  return move(partId, "withdraw", withdrawReasons[key.data]);
}

export async function cancelOrder(partId: string): Promise<FormState> {
  return move(partId, "cancel");
}
