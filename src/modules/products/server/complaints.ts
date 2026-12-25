import "server-only";
import { getPool, withTransaction } from "@/lib/db";
import type { ComplaintReason } from "../complaints";

/** Столько разных людей должны пожаловаться, чтобы товар скрылся (D-27). */
const COMPLAINTS_LIMIT = 3;

/** «own» — свой товар: на него не жалуются. */
export type ComplaintState = "own" | "sent" | "none";

export async function getComplaintState(
  userId: string,
  productId: string,
): Promise<ComplaintState> {
  const { rows } = await getPool().query<{ state: ComplaintState }>(
    `SELECT CASE
       WHEN user_id = $1 THEN 'own'
       WHEN EXISTS (SELECT 1 FROM product_complaints AS complaint
         WHERE complaint.product_id = product.id AND complaint.user_id = $1)
       THEN 'sent' ELSE 'none' END AS state
     FROM products AS product JOIN sellers ON sellers.id = seller_id
     WHERE product.id = $2`,
    [userId, productId],
  );
  return rows[0]?.state ?? "own";
}

/** Один человек — одна жалоба на товар. Своя и повторная не считаются. */
export async function addComplaint(
  userId: string,
  productId: string,
  reason: ComplaintReason,
): Promise<void> {
  await withTransaction(async (client) => {
    // Жалобы на товар идут по очереди, иначе две одновременные не увидят друг друга.
    const { rowCount } = await client.query(
      `SELECT 1 FROM products AS product JOIN sellers ON sellers.id = seller_id
       WHERE product.id = $2 AND user_id <> $1 FOR UPDATE OF product`,
      [userId, productId],
    );
    if (rowCount !== 1) return;

    await client.query(
      `INSERT INTO product_complaints (user_id, product_id, reason)
       VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [userId, productId, reason],
    );
    await client.query(
      `WITH hidden AS (
         UPDATE products SET hidden_at = now()
         WHERE id = $1 AND hidden_at IS NULL AND $2 <= (
           SELECT count(*) FROM product_complaints
           WHERE product_id = $1 AND resolved_at IS NULL)
         RETURNING id)
       INSERT INTO audit_log (action, subject_id)
       SELECT 'product.hidden', id FROM hidden`,
      [productId, COMPLAINTS_LIMIT],
    );
  });
}
