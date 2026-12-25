import "server-only";
import { getPool } from "@/lib/db";
import {
  actedBy,
  partCancelledBy,
  partItems,
  type OrderItem,
} from "@/modules/orders/server/orders";
import { cancelOverdueOrders } from "@/modules/orders/server/overdue";
import type { CancelledBy, SellerOrderStatus } from "@/modules/orders/statuses";
import { pageBounds, toPage, type ListParams, type Page } from "../params";

export type AdminOrder = {
  id: string;
  number: string;
  customer: string;
  shop: string;
  status: SellerOrderStatus;
  cancelledBy: CancelledBy | null;
  total: string;
  createdAt: Date;
  updatedAt: Date;
};

const columns = `part.id, number, customer_name AS customer, shop_name AS shop,
  part.status, ${partCancelledBy} AS "cancelledBy", part.total,
  part.created_at AS "createdAt", part.updated_at AS "updatedAt"`;
const source = "FROM seller_orders AS part JOIN orders ON orders.id = order_id";

/** Текущие идут от самых давних: зависшие заказы сразу наверху. */
export async function listAdminOrders({
  q,
  show,
  page,
}: ListParams): Promise<Page<AdminOrder>> {
  await cancelOverdueOrders();
  const isFinished = show === "finished";
  const { rows } = await getPool().query<AdminOrder>(
    `SELECT ${columns} ${source}
     WHERE (part.status IN ('completed', 'rejected', 'cancelled')) = $1
       AND ($2 = '' OR number::text = ltrim($2, '№ ')
         OR strpos(lower(concat_ws(' ', customer_name, shop_name)), lower($2)) > 0)
     ORDER BY part.updated_at ${isFinished ? "DESC" : ""}, part.id
     LIMIT $3 OFFSET $4`,
    [isFinished, q, ...pageBounds(page)],
  );
  return toPage(rows);
}

export type OrderEvent = {
  id: string;
  status: SellerOrderStatus;
  by: CancelledBy;
  reason: string | null;
  createdAt: Date;
};

export type AdminOrderDetails = AdminOrder & {
  customerPhone: string;
  sellerPhone: string | null;
  pickupPlace: string;
  region: string;
  items: OrderItem[];
  events: OrderEvent[];
};

export async function findAdminOrder(
  id: string,
): Promise<AdminOrderDetails | undefined> {
  await cancelOverdueOrders();
  const [order, events] = await Promise.all([
    getPool().query<Omit<AdminOrderDetails, "events">>(
      `SELECT ${columns}, customer_phone AS "customerPhone",
         users.phone AS "sellerPhone", part.pickup_place AS "pickupPlace",
         region_name AS region, ${partItems} AS items
       ${source} JOIN sellers ON sellers.id = seller_id
       JOIN users ON users.id = sellers.user_id WHERE part.id = $1`,
      [id],
    ),
    getPool().query<OrderEvent>(
      `SELECT event.id, to_status AS status, ${actedBy("event")} AS by, reason,
         event.created_at AS "createdAt"
       FROM seller_order_events AS event
       JOIN seller_orders AS part ON part.id = seller_order_id
       JOIN orders ON orders.id = order_id
       WHERE part.id = $1 ORDER BY event.created_at, event.id`,
      [id],
    ),
  ]);
  return order.rows[0] && { ...order.rows[0], events: events.rows };
}
