"use server";

import { refresh } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { requireUser } from "@/modules/auth/server/current-user";
import { addressIdSchema, addressSchema, profileSchema } from "./schemas";
import {
  createAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
} from "./server/addresses";
import { updateProfile } from "./server/profile";
import { findRegion } from "./server/regions";

export async function saveProfile(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const result = profileSchema.safeParse(Object.fromEntries(form));
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  await updateProfile(user.id, result.data);
  refresh();
  return { saved: true };
}

/** `id` равен null для нового адреса. */
export async function saveAddress(
  id: string | null,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const result = addressSchema.safeParse(Object.fromEntries(form));
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const region = await findRegion(result.data.regionCode);
  if (!region) {
    return { errors: { regionCode: ["Выберите область или город"] } };
  }
  if (!region.isCity && !result.data.locality) {
    return { errors: { locality: ["Укажите город или село"] } };
  }
  const address = region.isCity
    ? { ...result.data, locality: null }
    : result.data;

  if (id === null) {
    await createAddress(user.id, address);
  } else {
    const addressId = addressIdSchema.safeParse(id);
    const updated =
      addressId.success &&
      (await updateAddress(user.id, addressId.data, address));
    if (!updated) notFound();
  }
  redirect("/account");
}

export async function removeAddress(id: string): Promise<void> {
  const user = await requireUser();
  await deleteAddress(user.id, addressIdSchema.parse(id));
  refresh();
}

export async function makeAddressDefault(id: string): Promise<void> {
  const user = await requireUser();
  await setDefaultAddress(user.id, addressIdSchema.parse(id));
  refresh();
}
