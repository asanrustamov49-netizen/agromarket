"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { requireUser } from "@/modules/auth/server/current-user";
import { requiredPhone } from "@/modules/users/schemas";
import { getPhone, savePhone } from "@/modules/users/server/profile";
import { findRegion } from "@/modules/users/server/regions";
import { shopSchema } from "./schemas";
import { saveShop } from "./server/shop";

const shopWithPhoneSchema = shopSchema.extend({ phone: requiredPhone });

export async function submitShop(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const user = await requireUser();
  // Телефон спрашиваем один раз: если он есть в профиле, берём оттуда.
  const savedPhone = await getPhone(user.id);
  const result = shopWithPhoneSchema.safeParse({
    ...Object.fromEntries(form),
    ...(savedPhone && { phone: savedPhone }),
  });
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { phone, ...shop } = result.data;
  if (!(await findRegion(shop.regionCode))) {
    return { errors: { regionCode: ["Выберите область или город"] } };
  }

  if (!savedPhone) await savePhone(user.id, phone);
  await saveShop(user.id, shop);
  refresh();
  return { saved: true };
}
