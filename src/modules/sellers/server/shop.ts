import "server-only";
import { getPool } from "@/lib/db";
import type { Shop, ShopInput } from "../schemas";

export async function findShop(userId: string): Promise<Shop | undefined> {
  const { rows } = await getPool().query<Shop>(
    `SELECT id, name, region_code AS "regionCode",
       pickup_place AS "pickupPlace", suspended_at IS NOT NULL AS "isSuspended",
       suspended_by IS NOT NULL AS "isSuspendedByAdmin"
     FROM sellers WHERE user_id = $1`,
    [userId],
  );
  return rows[0];
}

/** У аккаунта один магазин: повторный вызов меняет его, а не создаёт второй. */
export async function saveShop(
  userId: string,
  { name, regionCode, pickupPlace }: ShopInput,
): Promise<void> {
  await getPool().query(
    `INSERT INTO sellers (user_id, name, region_code, pickup_place)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) DO UPDATE
     SET name = excluded.name, region_code = excluded.region_code,
       pickup_place = excluded.pickup_place`,
    [userId, name, regionCode, pickupPlace],
  );
}
