import "server-only";
import type { PoolClient } from "pg";
import { getPool } from "@/lib/db";
import type { ProductForSale } from "../types";

/**
 * Актуальные цена, остаток и продавец. Внутри транзакции заказа передаётся
 * `client`: строки блокируются по порядку id, и встречные заказы не зависают.
 */
export async function findForSale(
  buyerId: string,
  productIds: string[],
  client?: PoolClient,
): Promise<ProductForSale[]> {
  const { rows } = await (client ?? getPool()).query<ProductForSale>(
    `SELECT product.id AS "productId", product.name, photo_key AS "photoKey",
       unit, price, stock, min_order AS "minOrder",
       status = 'published' AND is_open AND hidden_at IS NULL
         AND suspended_at IS NULL AS "isOnSale",
       seller.user_id = $1 AS "isOwn", seller.id AS "sellerId",
       seller.name AS shop, pickup_place AS "pickupPlace", region.name AS region
     FROM products AS product
     JOIN categories AS category ON category.slug = category_slug
     JOIN sellers AS seller ON seller.id = seller_id
     JOIN regions AS region ON region.code = region_code
     WHERE product.id = ANY($2::uuid[])
     ORDER BY product.id ${client ? "FOR UPDATE OF product" : ""}`,
    [buyerId, productIds],
  );
  return rows;
}

/** Вызывать после `findForSale` в той же транзакции. */
export async function takeStock(
  client: PoolClient,
  lines: { productId: string; quantity: string }[],
): Promise<void> {
  const { rowCount } = await client.query(
    `UPDATE products SET stock = stock - line.quantity
     FROM unnest($1::uuid[], $2::numeric[]) AS line (id, quantity)
     WHERE products.id = line.id AND stock >= line.quantity`,
    [lines.map((line) => line.productId), lines.map((line) => line.quantity)],
  );
  if (rowCount !== lines.length) throw new Error("Остатка не хватает");
}

/** Возврат при отказе или отмене. Блокировка в том же порядке, что у заказа. */
export async function returnStock(
  client: PoolClient,
  lines: { productId: string; quantity: string }[],
): Promise<void> {
  const ids = lines.map((line) => line.productId);
  await client.query(
    "SELECT 1 FROM products WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE",
    [ids],
  );
  await client.query(
    `UPDATE products SET stock = stock + line.quantity
     FROM unnest($1::uuid[], $2::numeric[]) AS line (id, quantity)
     WHERE products.id = line.id`,
    [ids, lines.map((line) => line.quantity)],
  );
}
