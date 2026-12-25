import "server-only";
import type { PoolClient } from "pg";
import { FEATURED_LIMIT } from "../featured";

async function resolveComplaints(client: PoolClient, id: string) {
  const { rowCount } = await client.query(
    `UPDATE product_complaints SET resolved_at = now()
     WHERE product_id = $1 AND resolved_at IS NULL`,
    [id],
  );
  return rowCount !== 0;
}

/** Возвращает товар, скрытый по жалобам. Старые жалобы больше не считаются. */
export async function restoreProduct(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    "UPDATE products SET hidden_at = NULL WHERE id = $1 AND hidden_at IS NOT NULL",
    [id],
  );
  if (rowCount === 0) return false;
  await resolveComplaints(client, id);
  return true;
}

/** Жалобы рассмотрены, товар остаётся скрытым. */
export async function keepProductHidden(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    "SELECT 1 FROM products WHERE id = $1 AND hidden_at IS NOT NULL FOR UPDATE",
    [id],
  );
  return rowCount === 1 && resolveComplaints(client, id);
}

export async function featureProduct(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    `UPDATE products SET featured_at = now()
     WHERE id = $1 AND featured_at IS NULL AND $2 > (
       SELECT count(*) FROM products WHERE featured_at IS NOT NULL)`,
    [id, FEATURED_LIMIT],
  );
  return rowCount === 1;
}

export async function unfeatureProduct(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    "UPDATE products SET featured_at = NULL WHERE id = $1 AND featured_at IS NOT NULL",
    [id],
  );
  return rowCount === 1;
}
