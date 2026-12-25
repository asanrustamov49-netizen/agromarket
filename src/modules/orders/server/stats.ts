import "server-only";
import { getPool } from "@/lib/db";

export const STATS_DAYS = 30;

type Group = { count: number; total: string };
export type OrderStats = { completed: Group; active: Group; stopped: Group };

const group = (statuses: string) => `json_build_object(
  'count', count(*) FILTER (WHERE status IN (${statuses})),
  'total', COALESCE(sum(total) FILTER (WHERE status IN (${statuses})), 0)::text)`;

/** Заказы, оформленные за последние дни, по тому, чем они закончились. */
export async function getOrderStats(sellerId: string): Promise<OrderStats> {
  const { rows } = await getPool().query<OrderStats>(
    `SELECT ${group("'completed'")} AS completed,
       ${group("'pending_confirmation', 'accepted', 'preparing', 'ready_for_pickup'")} AS active,
       ${group("'rejected', 'cancelled'")} AS stopped
     FROM seller_orders
     WHERE seller_id = $1 AND created_at > now() - $2 * interval '1 day'`,
    [sellerId, STATS_DAYS],
  );
  return rows[0];
}
