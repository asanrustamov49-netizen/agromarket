import "server-only";
import { getPool } from "@/lib/db";
import {
  listProducts,
  visible,
  type ListedProduct,
} from "@/modules/catalog/server/listing";

const LIMIT = 100;

export async function isFavorite(
  userId: string,
  productId: string,
): Promise<boolean> {
  const { rowCount } = await getPool().query(
    "SELECT 1 FROM favorites WHERE user_id = $1 AND product_id = $2",
    [userId, productId],
  );
  return rowCount === 1;
}

export async function setFavorite(
  userId: string,
  productId: string,
  isWanted: boolean,
): Promise<void> {
  await getPool().query(
    isWanted
      ? `INSERT INTO favorites (user_id, product_id)
         SELECT $1, id FROM products WHERE id = $2 AND status = 'published'
         ON CONFLICT DO NOTHING`
      : "DELETE FROM favorites WHERE user_id = $1 AND product_id = $2",
    [userId, productId],
  );
}

/** Считает то же, что показывает список: снятые с продажи не входят. */
export async function countFavorites(userId: string): Promise<number> {
  const { rows } = await getPool().query<{ count: number }>(
    `SELECT count(*)::int AS count ${visible} AND product.id IN (
       SELECT product_id FROM favorites WHERE user_id = $1)`,
    [userId],
  );
  return rows[0].count;
}

/** Последние добавленные сверху. Снятые с продажи товары не показываются. */
export async function listFavorites(userId: string): Promise<ListedProduct[]> {
  const { rows } = await getPool().query<{ id: string }>(
    `SELECT product_id AS id FROM favorites WHERE user_id = $1
     ORDER BY created_at DESC LIMIT ${LIMIT}`,
    [userId],
  );
  if (rows.length === 0) return [];
  const ids = rows.map(({ id }) => id);
  const products = await listProducts({ ids, limit: LIMIT });
  return products.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}
