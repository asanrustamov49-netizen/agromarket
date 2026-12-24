import "server-only";
import { getPool } from "@/lib/db";
import type { Shop, ShopInput } from "../schemas";

export async function findShop(userId: string): Promise<Shop | undefined> {
  const { rows } = await getPool().query<Shop>(
    `SELECT id, name, region_code AS "regionCode" FROM sellers WHERE user_id = $1`,
    [userId],
  );
  return rows[0];
}

/** У аккаунта один магазин: повторный вызов меняет его, а не создаёт второй. */
export async function saveShop(
  userId: string,
  { name, regionCode }: ShopInput,
): Promise<void> {
  await getPool().query(
    `INSERT INTO sellers (user_id, name, region_code) VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE
     SET name = excluded.name, region_code = excluded.region_code`,
    [userId, name, regionCode],
  );
}
