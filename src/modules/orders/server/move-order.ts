import "server-only";
import { withTransaction } from "@/lib/db";
import { returnStock } from "@/modules/products/server/stock";
import {
  recordAnswer,
  recordMissedOrder,
} from "@/modules/sellers/server/reliability";
import {
  ANSWER_HOURS,
  isStopped,
  moves,
  type MoveName,
  type SellerOrderStatus,
} from "../statuses";

const isOverdue = `(status = 'pending_confirmation'
  AND created_at <= now() - ${ANSWER_HOURS} * interval '1 hour')`;

/** Кому разрешено действие. Просроченный заказ может только отменить система. */
const allowed = {
  seller: `seller_id = (SELECT id FROM sellers WHERE user_id = $3) AND NOT ${isOverdue}`,
  customer: `order_id IN (SELECT id FROM orders WHERE customer_id = $3) AND NOT ${isOverdue}`,
  admin: `EXISTS (SELECT 1 FROM users
    WHERE id = $3 AND role = 'admin' AND NOT is_blocked) AND NOT ${isOverdue}`,
  system: `$3::uuid IS NULL AND ${isOverdue}`,
};

/**
 * Меняет статус, только если он всё ещё прежний и заказ принадлежит этому
 * человеку. Поэтому из двух одновременных действий сработает одно, а остаток
 * вернётся ровно один раз. Пустой `actorId` — система.
 */
export async function moveOrder(
  actorId: string | null,
  partId: string,
  name: MoveName,
  reason: string | null = null,
): Promise<boolean> {
  const { from, to, by } = moves[name];

  return withTransaction(async (client) => {
    const { rows: parts } = await client.query<{
      status: SellerOrderStatus;
      sellerId: string;
    }>(
      `SELECT status, seller_id AS "sellerId" FROM seller_orders
       WHERE id = $1 AND status = ANY($2) AND ${allowed[by]} FOR UPDATE`,
      [partId, from, actorId],
    );
    const part = parts[0];
    if (!part) return false;

    await client.query("UPDATE seller_orders SET status = $2 WHERE id = $1", [
      partId,
      to,
    ]);
    await client.query(
      `INSERT INTO seller_order_events
         (seller_order_id, actor_id, from_status, to_status, reason, by_admin)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [partId, actorId, part.status, to, reason, by === "admin"],
    );
    if (by === "admin") {
      await client.query(
        `INSERT INTO audit_log (actor_id, action, subject_id)
         VALUES ($1, 'order.cancelled', $2)`,
        [actorId, partId],
      );
    }
    if (isStopped(to)) {
      const { rows } = await client.query<{
        productId: string;
        quantity: string;
      }>(
        `SELECT product_id AS "productId", quantity FROM order_items
         WHERE seller_order_id = $1`,
        [partId],
      );
      await returnStock(client, rows);
    }
    if (by === "system") await recordMissedOrder(client, part.sellerId);
    else if (by === "seller" && part.status === "pending_confirmation") {
      await recordAnswer(client, part.sellerId);
    }
    return true;
  });
}
