import "server-only";
import { getPool } from "@/lib/db";
import { cancelledBy } from "@/modules/orders/server/orders";
import {
  REMIND_AFTER_HOURS,
  type CancelledBy,
  type SellerOrderStatus,
} from "@/modules/orders/statuses";

type Base = {
  id: string;
  /** Магазин или товар, о котором речь. */
  name: string;
  createdAt: Date;
  isNew: boolean;
};

type OrderNotification = Base & {
  kind: "order";
  /** Кому адресовано: один человек может и покупать, и продавать. */
  audience: "customer" | "seller";
  status: SellerOrderStatus;
  cancelledBy: CancelledBy | null;
  subjectId: string;
  number: string;
  total: string;
  reason: string | null;
};

export type Notification =
  | OrderNotification
  | (Base & { kind: "reminder"; number: string })
  | (Base & { kind: "hidden"; subjectId: string })
  | (Base & { kind: "suspended"; byAdmin: boolean });

const order = `false AS "byAdmin", orders.id AS "subjectId", number, shop_name AS name, part.total`;
// Date хранит миллисекунды: без округления последнее событие осталось бы новым.
const at = (column: string) =>
  `date_trunc('milliseconds', ${column}) AS "createdAt"`;
const event = `to_status AS status, ${cancelledBy("event")} AS "cancelledBy",
  ${order}, reason, ${at("event.created_at")}`;
/** Уведомление не о заказе: статуса, номера и суммы у него нет. */
const notOrder = (
  subject: string,
  name: string,
  date: string,
  byAdmin = "false",
) =>
  `'seller', NULL, NULL, ${byAdmin}, ${subject}, NULL, ${name}, NULL, NULL, ${at(date)}`;
const remindAt = `part.created_at + ${REMIND_AFTER_HOURS} * interval '1 hour'`;

/** Своих действий человек в уведомлениях не видит, действия системы — видит. */
const feed = `(
  SELECT 'event-' || event.id AS id, 'order' AS kind, 'customer' AS audience, ${event}
  FROM orders JOIN seller_orders AS part ON order_id = orders.id
  JOIN seller_order_events AS event ON seller_order_id = part.id
  WHERE customer_id = $1 AND actor_id IS DISTINCT FROM $1
  UNION ALL
  SELECT 'event-' || event.id, 'order', 'seller', ${event}
  FROM sellers JOIN seller_orders AS part ON seller_id = sellers.id
  JOIN orders ON orders.id = order_id
  JOIN seller_order_events AS event ON seller_order_id = part.id
  WHERE user_id = $1 AND actor_id IS DISTINCT FROM $1
  UNION ALL
  SELECT 'order-' || part.id, 'order', 'seller', 'pending_confirmation', NULL,
    ${order}, NULL, ${at("part.created_at")}
  FROM sellers JOIN seller_orders AS part ON seller_id = sellers.id
  JOIN orders ON orders.id = order_id
  WHERE user_id = $1
  UNION ALL
  SELECT 'reminder-' || part.id, 'reminder', 'seller', status, NULL,
    ${order}, NULL, ${at(remindAt)}
  FROM sellers JOIN seller_orders AS part ON seller_id = sellers.id
  JOIN orders ON orders.id = order_id
  WHERE user_id = $1 AND status = 'pending_confirmation' AND ${remindAt} <= now()
  UNION ALL
  SELECT 'hidden-' || product.id, 'hidden',
    ${notOrder("product.id", "product.name", "hidden_at")}
  FROM sellers JOIN products AS product ON seller_id = sellers.id
  WHERE user_id = $1 AND hidden_at IS NOT NULL
  UNION ALL
  SELECT 'suspended-' || sellers.id, 'suspended',
    ${notOrder("sellers.id", "sellers.name", "suspended_at", "suspended_by IS NOT NULL")}
  FROM sellers WHERE user_id = $1 AND suspended_at IS NOT NULL
) AS feed`;

const isNew = `"createdAt" > (SELECT notifications_seen_at FROM users WHERE id = $1)`;

const LIMIT = 50;

export async function listNotifications(
  userId: string,
): Promise<Notification[]> {
  const { rows } = await getPool().query<Notification>(
    `SELECT *, ${isNew} AS "isNew" FROM ${feed}
     ORDER BY "createdAt" DESC, id DESC LIMIT ${LIMIT}`,
    [userId],
  );
  return rows;
}

export async function countNewNotifications(userId: string): Promise<number> {
  const { rows } = await getPool().query<{ count: number }>(
    `SELECT count(*)::int AS count FROM ${feed} WHERE ${isNew}`,
    [userId],
  );
  return rows[0].count;
}

/** Отмечает только показанное: пришедшее позже останется новым. */
export async function markSeen(userId: string, until: Date): Promise<void> {
  await getPool().query(
    `UPDATE users SET notifications_seen_at = LEAST($2, now())
     WHERE id = $1 AND notifications_seen_at < $2`,
    [userId, until],
  );
}
