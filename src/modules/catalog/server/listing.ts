import "server-only";
import { getPool } from "@/lib/db";
import type { Unit } from "@/modules/products/units";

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
  shop: string;
  category: string;
  categorySlug: string;
};

const listedColumns = `product.id, product.name, photo_key AS "photoKey", unit, price,
  stock > 0 AS "isAvailable", region.name AS region`;

/** Покупатель видит только опубликованное в открытых категориях. */
const visible = `FROM products AS product
  JOIN categories AS category ON category.slug = category_slug AND is_open
  JOIN sellers AS seller ON seller.id = seller_id
  JOIN regions AS region ON region.code = region_code
  WHERE status = 'published'`;

export type ListingFilter = {
  category?: string;
  search?: string;
  limit: number;
};

/** Поиск не различает «е» и «ё»: «мед» находит «Мёд». */
export async function listProducts({
  category,
  search,
  limit,
}: ListingFilter): Promise<ListedProduct[]> {
  const { rows } = await getPool().query<ListedProduct>(
    `SELECT ${listedColumns} ${visible}
       AND ($1::text IS NULL OR category_slug = $1)
       AND ($2::text IS NULL OR strpos(translate(lower(product.name), 'ё', 'е'), translate(lower($2), 'ё', 'е')) > 0)
     ORDER BY stock > 0 DESC, product.created_at DESC, product.id
     LIMIT $3`,
    [category || null, search || null, limit],
  );
  return rows;
}

export async function findProduct(
  id: string,
): Promise<ProductDetails | undefined> {
  const { rows } = await getPool().query<ProductDetails>(
    `SELECT ${listedColumns}, product.description, stock, seller.name AS shop,
       category.name AS category, category_slug AS "categorySlug"
     ${visible} AND product.id = $1`,
    [id],
  );
  return rows[0];
}
