import "server-only";
import { cache } from "react";
import { getPool } from "@/lib/db";
import type { Category } from "../types";

/** Закрытые категории (D-18) не показываются ни продавцу, ни покупателю. */
export const listOpenCategories = cache(
  async function listOpenCategories(): Promise<Category[]> {
    const { rows } = await getPool().query<Category>(
      "SELECT slug, name FROM categories WHERE is_open ORDER BY sort_order",
    );
    return rows;
  },
);
