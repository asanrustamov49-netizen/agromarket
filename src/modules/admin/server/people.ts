import "server-only";
import { getPool } from "@/lib/db";
import {
  pageBounds,
  pickFilter,
  toPage,
  type ListParams,
  type Page,
} from "../params";

export type Person = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  isBlocked: boolean;
  createdAt: Date;
  orders: number;
  shopId: string | null;
  shop: string | null;
  isDemo: boolean;
  isSuspended: boolean;
  products: number;
};

const filters: Record<string, string> = {
  shops: "sellers.id IS NOT NULL",
  stopped: "(is_blocked OR suspended_at IS NOT NULL)",
};

export async function listPeople({
  q,
  show,
  page,
}: ListParams): Promise<Page<Person>> {
  const { rows } = await getPool().query<Person>(
    `SELECT users.id, users.name, email, role = 'admin' AS "isAdmin",
       is_blocked AS "isBlocked", users.created_at AS "createdAt",
       (SELECT count(*)::int FROM orders WHERE customer_id = users.id) AS orders,
       sellers.id AS "shopId", sellers.name AS shop,
       COALESCE(is_demo, false) AS "isDemo",
       suspended_at IS NOT NULL AS "isSuspended",
       (SELECT count(*)::int FROM products WHERE seller_id = sellers.id) AS products
     FROM users LEFT JOIN sellers ON user_id = users.id
     WHERE ($1 = '' OR strpos(lower(concat_ws(' ', users.name, email, sellers.name)), lower($1)) > 0)
       AND ${pickFilter(filters, show)}
     ORDER BY users.created_at DESC, users.id LIMIT $2 OFFSET $3`,
    [q, ...pageBounds(page)],
  );
  return toPage(rows);
}
