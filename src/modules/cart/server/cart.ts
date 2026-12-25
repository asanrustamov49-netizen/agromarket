import "server-only";
import type { PoolClient } from "pg";
import { getPool } from "@/lib/db";
import { quantityProblem } from "@/modules/products/availability";
import { findForSale } from "@/modules/products/server/stock";
import { toCartItem, type CartItem } from "../cart";

/** С `client` товары блокируются до конца транзакции заказа. */
export async function listCart(
  userId: string,
  client?: PoolClient,
): Promise<CartItem[]> {
  const { rows } = await (client ?? getPool()).query<{
    productId: string;
    quantity: string;
  }>(
    `SELECT product_id AS "productId", quantity FROM cart_items
     WHERE user_id = $1 ORDER BY added_at, product_id`,
    [userId],
  );
  if (rows.length === 0) return [];

  const products = await findForSale(
    userId,
    rows.map(({ productId }) => productId),
    client,
  );
  const byId = new Map(products.map((item) => [item.productId, item]));
  return rows.flatMap(({ productId, quantity }) => {
    const product = byId.get(productId);
    return product ? [toCartItem(product, quantity)] : [];
  });
}

export async function getCartQuantity(
  userId: string,
  productId: string,
): Promise<string | undefined> {
  const { rows } = await getPool().query<{ quantity: string }>(
    "SELECT quantity FROM cart_items WHERE user_id = $1 AND product_id = $2",
    [userId, productId],
  );
  return rows[0]?.quantity;
}

/** Количество заменяется, а не прибавляется: двойное нажатие безопасно. */
export async function saveCartItem(
  userId: string,
  productId: string,
  quantity: string,
): Promise<string | undefined> {
  const [product] = await findForSale(userId, [productId]);
  if (!product) return "Товар не найден";
  const problem = quantityProblem(quantity, product);
  if (problem) return problem;

  await getPool().query(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity`,
    [userId, productId, quantity],
  );
}

export async function removeCartItems(
  userId: string,
  productIds: string[],
  client?: PoolClient,
): Promise<void> {
  await (client ?? getPool()).query(
    "DELETE FROM cart_items WHERE user_id = $1 AND product_id = ANY($2::uuid[])",
    [userId, productIds],
  );
}

export async function countCart(userId: string): Promise<number> {
  const { rows } = await getPool().query<{ count: number }>(
    "SELECT count(*)::int AS count FROM cart_items WHERE user_id = $1",
    [userId],
  );
  return rows[0].count;
}
