import "server-only";
import type { PoolClient } from "pg";

/** Администратора заблокировать нельзя, в том числе самого себя. */
export async function blockUser(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    `UPDATE users SET is_blocked = true
     WHERE id = $1 AND NOT is_blocked AND role <> 'admin'`,
    [id],
  );
  return rowCount === 1;
}

export async function unblockUser(
  client: PoolClient,
  id: string,
): Promise<boolean> {
  const { rowCount } = await client.query(
    "UPDATE users SET is_blocked = false WHERE id = $1 AND is_blocked",
    [id],
  );
  return rowCount === 1;
}
