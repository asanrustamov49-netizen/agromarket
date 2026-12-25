import "server-only";
import { getPool } from "@/lib/db";
import type { Unit } from "@/modules/products/units";

export type FeaturedChoice = {
  id: string;
  name: string;
  photoKey: string;
  unit: Unit;
  price: string;
  shop: string;
  isFeatured: boolean;
  /** Покупатель может купить товар прямо сейчас. */
  isOnSale: boolean;
};

const isOnSale = `(product.status = 'published' AND is_open
  AND hidden_at IS NULL AND suspended_at IS NULL
  AND stock > 0 AND stock >= COALESCE(min_order, 0))`;

export const CHOICES_LIMIT = 48;

/** Выбранные видны всегда, даже если сейчас не продаются: иначе их не убрать. */
export async function listFeaturedChoices(
  search: string,
): Promise<FeaturedChoice[]> {
  const { rows } = await getPool().query<FeaturedChoice>(
    `SELECT product.id, product.name, photo_key AS "photoKey", unit, price,
       sellers.name AS shop, featured_at IS NOT NULL AS "isFeatured",
       ${isOnSale} AS "isOnSale"
     FROM products AS product
     JOIN categories ON categories.slug = category_slug
     JOIN sellers ON sellers.id = seller_id
     WHERE featured_at IS NOT NULL OR (${isOnSale} AND
       ($1 = '' OR strpos(lower(concat_ws(' ', product.name, sellers.name)), lower($1)) > 0))
     ORDER BY featured_at NULLS LAST, product.created_at DESC, product.id
     LIMIT ${CHOICES_LIMIT}`,
    [search],
  );
  return rows;
}
