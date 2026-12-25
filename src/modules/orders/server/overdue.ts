import "server-only";
import { getPool } from "@/lib/db";
import { ANSWER_HOURS } from "../statuses";
import { moveOrder } from "./move-order";

const BATCH = 50;

/**
 * Отменяет заказы, на которые продавец не ответил вовремя (D-05). Расписания
 * нет: проверка идёт при открытии сайта и перед чтением заказов. Повтор и
 * одновременный запуск безопасны, каждый заказ отменится один раз.
 */
export async function cancelOverdueOrders(): Promise<void> {
  const { rows } = await getPool().query<{ id: string }>(
    `SELECT id FROM seller_orders
     WHERE status = 'pending_confirmation'
       AND created_at <= now() - $1 * interval '1 hour'
     ORDER BY created_at LIMIT ${BATCH}`,
    [ANSWER_HOURS],
  );
  for (const { id } of rows) await moveOrder(null, id, "expire");
}
