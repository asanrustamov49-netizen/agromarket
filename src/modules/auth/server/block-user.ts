import "server-only";
import { withTransaction } from "@/lib/db";

/** Блокирует пользователя и завершает все его сессии. Права проверяет вызывающий код. */
export async function blockUser(userId: string): Promise<void> {
  await withTransaction(async (client) => {
    await client.query("UPDATE users SET is_blocked = true WHERE id = $1", [
      userId,
    ]);
    await client.query("DELETE FROM auth_sessions WHERE user_id = $1", [
      userId,
    ]);
  });
}
