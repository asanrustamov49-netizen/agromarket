import "server-only";
import type { PoolClient } from "pg";

/** Останавливает магазин по решению администратора. */
export async function suspendShop(
  client: PoolClient,
  id: string,
  adminId: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    `UPDATE sellers SET suspended_at = now(), suspended_by = $2,
       suspension_reviewed_at = now()
     WHERE id = $1 AND suspended_at IS NULL`,
    [id, adminId],
  );
  return rowCount === 1;
}

/** Магазин начинает заново: пропущенные заказы больше не считаются. */
export async function restoreShop(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    `UPDATE sellers SET suspended_at = NULL, suspended_by = NULL,
       suspension_reviewed_at = NULL, missed_orders = 0
     WHERE id = $1 AND suspended_at IS NOT NULL
       AND NOT (SELECT is_blocked FROM users WHERE users.id = user_id)`,
    [id],
  );
  return rowCount === 1;
}

/** Магазин остаётся остановленным и уходит из списка нерешённых. */
export async function keepShopSuspended(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    `UPDATE sellers SET suspension_reviewed_at = now()
     WHERE id = $1 AND suspended_at IS NOT NULL
       AND suspension_reviewed_at IS NULL`,
    [id],
  );
  return rowCount === 1;
}
