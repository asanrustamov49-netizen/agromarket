import "server-only";
import type { PoolClient } from "pg";

/** Столько заказов подряд без ответа приостанавливают магазин (D-27). */
const MISSED_ORDERS_LIMIT = 3;

/** Продавец принял или отклонил заказ: счёт пропущенных начинается заново. */
export async function recordAnswer(
  client: PoolClient,
  sellerId: string,
): Promise<void> {
  await client.query(
    "UPDATE sellers SET missed_orders = 0 WHERE id = $1 AND missed_orders > 0",
    [sellerId],
  );
}

export async function recordMissedOrder(
  client: PoolClient,
  sellerId: string,
): Promise<void> {
  await client.query(
    "UPDATE sellers SET missed_orders = missed_orders + 1 WHERE id = $1",
    [sellerId],
  );
  await client.query(
    `WITH suspended AS (
       UPDATE sellers SET suspended_at = now(), suspension_reviewed_at = NULL
       WHERE id = $1 AND missed_orders >= $2
         AND suspended_at IS NULL AND NOT is_demo
       RETURNING id)
     INSERT INTO audit_log (action, subject_id)
     SELECT 'shop.suspended', id FROM suspended`,
    [sellerId, MISSED_ORDERS_LIMIT],
  );
}
