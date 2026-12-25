import "server-only";
import type { PoolClient } from "pg";
import { withTransaction } from "@/lib/db";
import {
  featureProduct,
  keepProductHidden,
  restoreProduct,
  unfeatureProduct,
} from "@/modules/products/server/moderation";
import {
  keepShopSuspended,
  restoreShop,
  suspendShop,
} from "@/modules/sellers/server/suspension";
import { blockUser, unblockUser } from "@/modules/users/server/blocking";
import type { Decision } from "../decisions";

type Handler = (
  client: PoolClient,
  subjectId: string,
  adminId: string,
) => Promise<boolean>;

const record = (
  client: PoolClient,
  adminId: string,
  decision: Decision,
  subjectId: string,
) =>
  client.query(
    "INSERT INTO audit_log (actor_id, action, subject_id) VALUES ($1, $2, $3)",
    [adminId, decision, subjectId],
  );

/** Заблокированный не ответит на заказы, поэтому магазин уходит с сайта сразу. */
async function blockWithShop(
  client: PoolClient,
  userId: string,
  adminId: string,
): Promise<boolean> {
  if (!(await blockUser(client, userId))) return false;
  const { rows } = await client.query<{ id: string }>(
    "SELECT id FROM sellers WHERE user_id = $1",
    [userId],
  );
  const shopId = rows[0]?.id;
  if (shopId && (await suspendShop(client, shopId, adminId))) {
    await record(client, adminId, "shop.suspended", shopId);
  }
  return true;
}

const handlers: Record<Decision, Handler> = {
  "product.restored": restoreProduct,
  "product.kept": keepProductHidden,
  "product.featured": featureProduct,
  "product.unfeatured": unfeatureProduct,
  "shop.suspended": suspendShop,
  "shop.restored": restoreShop,
  "shop.kept": keepShopSuspended,
  "user.blocked": blockWithShop,
  "user.unblocked": unblockUser,
};

/**
 * Решение и запись в журнал сохраняются вместе или не сохраняются вовсе.
 * `false` — делать уже нечего: состояние изменилось раньше.
 */
export async function decide(
  adminId: string,
  decision: Decision,
  subjectId: string,
): Promise<boolean> {
  return withTransaction(async (client) => {
    const { rowCount } = await client.query(
      "SELECT 1 FROM users WHERE id = $1 AND role = 'admin' AND NOT is_blocked",
      [adminId],
    );
    if (rowCount !== 1) return false;
    if (!(await handlers[decision](client, subjectId, adminId))) return false;
    await record(client, adminId, decision, subjectId);
    return true;
  });
}
