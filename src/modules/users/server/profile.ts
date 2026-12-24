import "server-only";
import { getPool } from "@/lib/db";
import type { ProfileInput } from "../schemas";

export async function getPhone(userId: string): Promise<string | null> {
  const { rows } = await getPool().query<{ phone: string | null }>(
    "SELECT phone FROM users WHERE id = $1",
    [userId],
  );
  return rows[0]?.phone ?? null;
}

export async function savePhone(userId: string, phone: string): Promise<void> {
  await getPool().query("UPDATE users SET phone = $2 WHERE id = $1", [
    userId,
    phone,
  ]);
}

export async function updateProfile(
  userId: string,
  { name, phone }: ProfileInput,
): Promise<void> {
  await getPool().query("UPDATE users SET name = $2, phone = $3 WHERE id = $1", [
    userId,
    name,
    phone,
  ]);
}
