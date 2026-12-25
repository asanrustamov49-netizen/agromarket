import "server-only";
import { getPool } from "@/lib/db";
import type { Unit } from "@/modules/products/units";
import { inSale } from "./listing";

export type CategorySummary = {
  slug: string;
  name: string;
  count: number;
  /** Самая низкая цена за килограмм, а если на вес ничего нет, за штуку. */
  price: string | null;
  unit: Unit | null;
};

export async function summarizeCategories(): Promise<CategorySummary[]> {
  const { rows } = await getPool().query<CategorySummary>(
    `SELECT open.slug, open.name, count(item.price)::int AS count,
       (array_agg(item.price ORDER BY item.unit = 'pcs', item.price))[1] AS price,
       (array_agg(item.unit ORDER BY item.unit = 'pcs', item.price))[1] AS unit
     FROM categories AS open
     LEFT JOIN (SELECT category_slug, price, unit ${inSale}) AS item
       ON item.category_slug = open.slug
     WHERE open.is_open
     GROUP BY open.slug
     ORDER BY open.sort_order`,
  );
  return rows;
}

export type RegionSummary = { code: string; name: string; count: number };

/** Только области, где сейчас есть что купить. */
export async function summarizeRegions(): Promise<RegionSummary[]> {
  const { rows } = await getPool().query<RegionSummary>(
    `SELECT region.code, region.name, count(*)::int AS count ${inSale}
     GROUP BY region.code
     ORDER BY count DESC, region.sort_order`,
  );
  return rows;
}

export type ShopSummary = {
  id: string;
  name: string;
  region: string;
  count: number;
  /** До трёх последних фото. */
  photos: string[];
};

/** Магазины, где есть что купить, сначала с большим выбором. */
export async function summarizeShops(limit: number): Promise<ShopSummary[]> {
  const { rows } = await getPool().query<ShopSummary>(
    `SELECT seller.id, seller.name, region.name AS region, count(*)::int AS count,
       (array_agg(photo_key ORDER BY product.created_at DESC, product.id))[1:3] AS photos
     ${inSale}
     GROUP BY seller.id, region.code
     ORDER BY count DESC, seller.name
     LIMIT $1`,
    [limit],
  );
  return rows;
}
