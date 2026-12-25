import "server-only";
import { getPool } from "@/lib/db";

/** Фото продавцов хранятся в базе (D-20). Другое хранилище меняется только здесь. */
export async function putPhoto(key: string, bytes: Uint8Array): Promise<void> {
  await getPool().query(
    "INSERT INTO product_photos (key, bytes) VALUES ($1, $2)",
    [key, Buffer.from(bytes)],
  );
}

export async function getPhoto(key: string): Promise<Uint8Array | undefined> {
  const { rows } = await getPool().query<{ bytes: Buffer }>(
    "SELECT bytes FROM product_photos WHERE key = $1",
    [key],
  );
  return rows[0]?.bytes;
}

export async function deletePhoto(key: string): Promise<void> {
  await getPool().query("DELETE FROM product_photos WHERE key = $1", [key]);
}
