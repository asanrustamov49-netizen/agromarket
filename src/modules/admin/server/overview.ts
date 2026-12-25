import "server-only";
import { getPool } from "@/lib/db";
import { cancelOverdueOrders } from "@/modules/orders/server/overdue";
import type { ComplaintReason } from "@/modules/products/complaints";

export type Overview = {
  waitingOrders: number;
  monthOrders: number;
  monthSales: string;
  workingShops: number;
  shops: number;
};

export async function getOverview(): Promise<Overview> {
  await cancelOverdueOrders();
  const { rows } = await getPool().query<Overview>(
    `SELECT
       (SELECT count(*)::int FROM seller_orders
        WHERE status = 'pending_confirmation') AS "waitingOrders",
       (SELECT count(*)::int FROM orders
        WHERE created_at > now() - interval '30 days') AS "monthOrders",
       (SELECT COALESCE(sum(total), 0)::text FROM seller_orders
        WHERE status = 'completed'
          AND updated_at > now() - interval '30 days') AS "monthSales",
       (SELECT count(*)::int FROM sellers
        WHERE suspended_at IS NULL) AS "workingShops",
       (SELECT count(*)::int FROM sellers) AS shops`,
  );
  return rows[0];
}

export type Case = {
  id: string;
  kind: "product" | "shop";
  name: string;
  photoKey: string | null;
  shop: string;
  /** Сколько товаров ушло с сайта вместе с магазином. */
  products: number;
  stoppedAt: Date;
  byAdmin: boolean;
  complaints: { reason: ComplaintReason; count: number }[];
};

const complaints = (onlyNew: boolean) => `COALESCE((
  SELECT json_agg(json_build_object('reason', reason, 'count', count)
    ORDER BY count DESC, reason)
  FROM (SELECT reason, count(*)::int AS count FROM product_complaints
    WHERE product_id = product.id ${onlyNew ? "AND resolved_at IS NULL" : ""}
    GROUP BY reason) AS grouped), '[]')`;

const isUnresolved = `EXISTS (SELECT 1 FROM product_complaints
  WHERE product_id = product.id AND resolved_at IS NULL)`;

/** Магазин заблокированного человека вернуть нельзя, поэтому решать нечего. */
const cases = (isDecided: boolean) => `
  SELECT product.id, 'product' AS kind, product.name, photo_key AS "photoKey",
    sellers.name AS shop, 1 AS products, hidden_at AS "stoppedAt",
    false AS "byAdmin", ${complaints(!isDecided)} AS complaints
  FROM products AS product JOIN sellers ON sellers.id = seller_id
  WHERE hidden_at IS NOT NULL AND ${isDecided ? "NOT" : ""} ${isUnresolved}
  UNION ALL
  SELECT sellers.id, 'shop', sellers.name, NULL, sellers.name,
    (SELECT count(*)::int FROM products WHERE seller_id = sellers.id),
    suspended_at, suspended_by IS NOT NULL, '[]'
  FROM sellers JOIN users ON users.id = user_id
  WHERE suspended_at IS NOT NULL AND NOT is_blocked
    AND suspension_reviewed_at IS ${isDecided ? "NOT NULL" : "NULL"}`;

const LIMIT = 50;

export async function listCases(isDecided: boolean): Promise<Case[]> {
  const { rows } = await getPool().query<Case>(
    `${cases(isDecided)} ORDER BY "stoppedAt" ${isDecided ? "DESC" : ""}, id
     LIMIT ${LIMIT}`,
  );
  return rows;
}

export async function countCases(): Promise<number> {
  const { rows } = await getPool().query<{ count: number }>(
    `SELECT count(*)::int AS count FROM (${cases(false)}) AS waiting`,
  );
  return rows[0].count;
}
