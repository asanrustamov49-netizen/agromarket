"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/modules/auth/server/current-user";
import { productIdSchema } from "@/modules/products/schemas";
import { setFavorite } from "./server/favorites";

export async function toggleFavorite(
  productId: string,
  isWanted: boolean,
): Promise<void> {
  const { id } = await requireUser();
  await setFavorite(
    id,
    productIdSchema.parse(productId),
    z.boolean().parse(isWanted),
  );
  refresh();
}
