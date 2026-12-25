import "server-only";
import { cache } from "react";
import { getPool } from "@/lib/db";
import type { Unit } from "@/modules/products/units";
import { priceBands, type PriceBand, type Sort } from "../listing-params";

export type ListedProduct = {
  id: string;
  name: string;
  photoKey: string;
  unit: Unit;
  price: string;
  isAvailable: boolean;
  region: string;
};

export type ProductDetails = ListedProduct & {
  description: string | null;
  stock: string;
  minOrder: string | null;
  shop: string;
  sellerId: string;
  category: string;
  categorySlug: string;
  isDemo: boolean;
};

/** Остаток меньше минимального заказа купить нельзя. */
const available = "(stock > 0 AND stock >= COALESCE(min_order, 0))";

const listedColumns = `product.id, product.name, photo_key AS "photoKey", unit, price,
  ${available} AS "isAvailable", region.name AS region`;

/** Покупатель не видит снятое, скрытое по жалобам и товары остановленных магазинов. */
export const visible = `FROM products AS product
  JOIN categories AS category ON category.slug = category_slug AND is_open
  JOIN sellers AS seller ON seller.id = seller_id
  JOIN regions AS region ON region.code = region_code
  WHERE status = 'published' AND hidden_at IS NULL AND suspended_at IS NULL`;

/** То же, но без закончившихся: для чисел на главной. */
export const inSale = `${visible} AND ${available}`;

export type ListingFilter = {
  category?: string;
  search?: string;
  region?: string;
  price?: PriceBand | "";
  inStock?: boolean;
  sellerId?: string;
  ids?: string[];
  /** Только выбранные администратором, в порядке выбора (D-23). */
  isFeatured?: boolean;
  sort?: Sort;
  limit: number;
};

/**
 * Цена за килограмм и за штуку несравнимы, поэтому при сортировке по цене
 * сначала идут товары на вес, затем штучные.
 */
const orders: Record<Sort, string> = {
  new: "product.created_at DESC",
  cheap: "unit, price, product.created_at DESC",
  expensive: "unit, price DESC, product.created_at DESC",
};

const plain = (text: string) => `translate(lower(${text}), 'ё', 'е')`;
const nameMatches = (text: string) =>
  `strpos(${plain("product.name")}, ${plain(text)}) > 0`;

/**
 * Часть названия находит товар уже по первым буквам, а описание и категория
 * ищутся по словам в любой форме. «Мед» находит «Мёд».
 */
const matches = (text: string) => `(${nameMatches(text)} OR
  to_tsvector('russian', ${plain("concat_ws(' ', product.name, category.name, product.description)")})
  @@ plainto_tsquery('russian', ${plain(text)}))`;

export async function listProducts({
  category,
  search,
  region,
  price,
  inStock = false,
  sellerId,
  ids,
  isFeatured = false,
  sort = "new",
  limit,
}: ListingFilter): Promise<ListedProduct[]> {
  const band = price ? priceBands[price] : undefined;
  const { rows } = await getPool().query<ListedProduct>(
    `SELECT ${listedColumns} ${visible}
       AND ($1::text IS NULL OR category_slug = $1)
       AND ($2::text IS NULL OR ${matches("$2")})
       AND ($3::text IS NULL OR region_code = $3)
       AND ($4::uuid IS NULL OR seller_id = $4)
       AND ($6::uuid[] IS NULL OR product.id = ANY($6))
       AND ($7::numeric IS NULL OR price >= $7)
       AND ($8::numeric IS NULL OR price <= $8)
       AND (NOT $9 OR ${available})
       AND (NOT $10 OR featured_at IS NOT NULL)
     ORDER BY ${isFeatured ? "featured_at," : ""} ${available} DESC, ${sort === "new" ? `($2 IS NOT NULL AND ${nameMatches("$2")}) DESC,` : ""}
       ${orders[sort]}, product.id
     LIMIT $5`,
    [
      category || null,
      search || null,
      region || null,
      sellerId ?? null,
      limit,
      ids ?? null,
      band?.from ?? null,
      band?.to ?? null,
      inStock,
      isFeatured,
    ],
  );
  return rows;
}

export type CategoryMatch = { slug: string; name: string; count: number };

/** Сколько товаров по запросу лежит в каждой категории. */
export async function countMatches(search: string): Promise<CategoryMatch[]> {
  const { rows } = await getPool().query<CategoryMatch>(
    `SELECT category.slug, category.name, count(*)::int AS count
     ${visible} AND ${matches("$1")}
     GROUP BY category.slug
     ORDER BY count DESC, category.sort_order`,
    [search],
  );
  return rows;
}

/** Страница и её описание для поиска спрашивают одно и то же: `cache` оставляет один запрос. */
export const findProduct = cache(async function findProduct(
  id: string,
): Promise<ProductDetails | undefined> {
  const { rows } = await getPool().query<ProductDetails>(
    `SELECT ${listedColumns}, product.description, stock, min_order AS "minOrder", seller.name AS shop,
       seller.id AS "sellerId",
       category.name AS category, category_slug AS "categorySlug", is_demo AS "isDemo"
     ${visible} AND product.id = $1`,
    [id],
  );
  return rows[0];
});

export type SellerInfo = { name: string; region: string };

/** Телефон не отдаём: контакты скрыты до заказа (SELL-4). */
export const findSeller = cache(async function findSeller(
  id: string,
): Promise<SellerInfo | undefined> {
  const { rows } = await getPool().query<SellerInfo>(
    `SELECT seller.name, region.name AS region FROM sellers AS seller
     JOIN regions AS region ON region.code = region_code
     WHERE seller.id = $1`,
    [id],
  );
  return rows[0];
});
