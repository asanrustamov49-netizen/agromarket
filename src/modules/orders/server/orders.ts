import "server-only";
import { getPool } from "@/lib/db";
import type { Unit } from "@/modules/products/units";
import type { CancelledBy, SellerOrderStatus } from "../statuses";
import { cancelOverdueOrders } from "./overdue";

export type OrderItem = {
  productId: string;
  name: string;
  photoKey: string;
  unit: Unit;
  price: string;
  quantity: string;
  amount: string;
};

type PartBase = {
  id: string;
  status: SellerOrderStatus;
  cancelledBy: CancelledBy | null;
  /** Причина отказа или отмены продавцом. */
  reason: string | null;
  total: string;
  items: OrderItem[];
};

export type OrderPart = PartBase & {
  sellerId: string;
  shop: string;
  region: string;
  pickupPlace: string;
  /** Контакт открывается покупателю только после заказа (SELL-4). */
  phone: string | null;
};

export type CustomerOrder = {
  id: string;
  number: string;
  total: string;
  createdAt: Date;
  parts: OrderPart[];
};

/** Продавец видит только свою часть: о других магазинах в заказе не узнаёт. */
export type SellerOrder = PartBase & {
  number: string;
  createdAt: Date;
  customerName: string;
  customerPhone: string;
};

// Числа внутри JSON передаём строками, иначе «120.00» превратится в 120.
export const partItems = `(
  SELECT json_agg(json_build_object(
    'productId', item.product_id, 'name', item.name,
    'photoKey', product.photo_key, 'unit', item.unit,
    'price', item.price::text, 'quantity', item.quantity::text,
    'amount', item.amount::text) ORDER BY item.name)
  FROM order_items AS item JOIN products AS product ON product.id = product_id
  WHERE seller_order_id = part.id)`;

export const partReason = `(
  SELECT reason FROM seller_order_events
  WHERE seller_order_id = part.id AND reason IS NOT NULL LIMIT 1)`;

/** Кто выполнил действие. Нужна таблица orders в запросе. */
export const actedBy = (event: string) => `CASE
  WHEN ${event}.by_admin THEN 'admin'
  WHEN ${event}.actor_id IS NULL THEN 'system'
  WHEN ${event}.actor_id = orders.customer_id THEN 'customer'
  ELSE 'seller' END`;

export const cancelledBy = (event: string) =>
  `CASE WHEN ${event}.to_status = 'cancelled' THEN ${actedBy(event)} END`;

export const partCancelledBy = `(
  SELECT ${cancelledBy("event")} FROM seller_order_events AS event
  WHERE seller_order_id = part.id AND to_status = 'cancelled')`;

const selectOrders = `
  SELECT id, number, total, created_at AS "createdAt", (
    SELECT json_agg(json_build_object(
      'id', part.id, 'sellerId', seller_id, 'shop', shop_name,
      'region', region_name, 'pickupPlace', part.pickup_place,
      'phone', users.phone, 'status', part.status, 'reason', ${partReason},
      'cancelledBy', ${partCancelledBy},
      'total', part.total::text, 'items', ${partItems}
      ) ORDER BY shop_name, part.id)
    FROM seller_orders AS part
    JOIN sellers ON sellers.id = seller_id
    JOIN users ON users.id = sellers.user_id
    WHERE order_id = orders.id
  ) AS parts
  FROM orders WHERE customer_id = $1`;

export async function listOrders(
  customerId: string,
  limit?: number,
): Promise<CustomerOrder[]> {
  await cancelOverdueOrders();
  const { rows } = await getPool().query<CustomerOrder>(
    `${selectOrders} ORDER BY created_at DESC LIMIT $2`,
    [customerId, limit ?? null],
  );
  return rows;
}

/** Чужой заказ ведёт себя как несуществующий. */
export async function findOrder(
  customerId: string,
  id: string,
): Promise<CustomerOrder | undefined> {
  await cancelOverdueOrders();
  const { rows } = await getPool().query<CustomerOrder>(
    `${selectOrders} AND id = $2`,
    [customerId, id],
  );
  return rows[0];
}

const finished = "part.status IN ('completed', 'rejected', 'cancelled')";

/** Заказы покупателя, где хотя бы одна часть ещё не выдана и не отменена. */
export async function countActiveOrders(customerId: string): Promise<number> {
  const { rows } = await getPool().query<{ count: number }>(
    `SELECT count(DISTINCT order_id)::int AS count
     FROM seller_orders AS part JOIN orders ON orders.id = order_id
     WHERE customer_id = $1 AND NOT ${finished}`,
    [customerId],
  );
  return rows[0].count;
}

/** Активные: сначала новые, среди них дольше всех ждущие. Готовые: свежие выше. */
export async function listSellerOrders(
  sellerId: string,
  isFinished: boolean,
): Promise<SellerOrder[]> {
  await cancelOverdueOrders();
  const order = isFinished
    ? "part.updated_at DESC"
    : "part.status = 'pending_confirmation' DESC, part.created_at";
  const { rows } = await getPool().query<SellerOrder>(
    `SELECT part.id, number, part.created_at AS "createdAt", part.status,
       part.total, customer_name AS "customerName",
       customer_phone AS "customerPhone", ${partReason} AS reason,
       ${partCancelledBy} AS "cancelledBy",
       ${partItems} AS items
     FROM seller_orders AS part JOIN orders ON orders.id = order_id
     WHERE seller_id = $1 AND ${finished} = $2
     ORDER BY ${order}, part.id`,
    [sellerId, isFinished],
  );
  return rows;
}

export async function countNewOrders(userId: string): Promise<number> {
  const { rows } = await getPool().query<{ count: number }>(
    `SELECT count(*)::int AS count
     FROM seller_orders JOIN sellers ON sellers.id = seller_id
     WHERE user_id = $1 AND status = 'pending_confirmation'`,
    [userId],
  );
  return rows[0].count;
}
