import "server-only";
import { randomUUID } from "node:crypto";
import { getPool } from "@/lib/db";
import { deletePhoto, putPhoto } from "@/lib/storage";
import type { DetailsInput, ProductInput } from "../schemas";
import type { OwnProduct } from "../types";

const columns = `id, name, description, photo_key AS "photoKey", unit, price,
  stock, min_order AS "minOrder", status, hidden_at IS NOT NULL AS "isHidden"`;

const UNIQUE_VIOLATION = "23505";

/** Все запросы продавца ограничены его магазином: чужой товар не найдётся. */
export async function listOwnProducts(sellerId: string): Promise<OwnProduct[]> {
  const { rows } = await getPool().query<OwnProduct>(
    `SELECT ${columns} FROM products WHERE seller_id = $1 ORDER BY created_at DESC`,
    [sellerId],
  );
  return rows;
}

export async function findOwnProduct(
  sellerId: string,
  id: string,
): Promise<OwnProduct | undefined> {
  const { rows } = await getPool().query<OwnProduct>(
    `SELECT ${columns} FROM products WHERE seller_id = $1 AND id = $2`,
    [sellerId, id],
  );
  return rows[0];
}

export type CreateResult =
  { id: string } | { problem: "duplicate" | "closed-category" };

async function savePhoto(photo: File): Promise<string> {
  const key = `${randomUUID()}.jpg`;
  await putPhoto(key, new Uint8Array(await photo.arrayBuffer()));
  return key;
}

export async function createProduct(
  sellerId: string,
  { photo, ...product }: ProductInput,
): Promise<CreateResult> {
  const { rows: open } = await getPool().query(
    "SELECT 1 FROM categories WHERE slug = $1 AND is_open",
    [product.categorySlug],
  );
  if (open.length === 0) return { problem: "closed-category" };

  const photoKey = await savePhoto(photo);

  try {
    const { rows } = await getPool().query<{ id: string }>(
      `INSERT INTO products
         (seller_id, category_slug, name, description, photo_key, unit, price, stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (seller_id, lower(name)) DO NOTHING
       RETURNING id`,
      [
        sellerId,
        product.categorySlug,
        product.name,
        product.description,
        photoKey,
        product.unit,
        product.price,
        product.stock,
      ],
    );
    if (rows[0]) return rows[0];
  } catch (error) {
    await deletePhoto(photoKey);
    throw error;
  }

  await deletePhoto(photoKey);
  return { problem: "duplicate" };
}

/** Остаток мог уменьшить заказ: меняем только то число, которое продавец видел. */
export async function updateOffer(
  sellerId: string,
  id: string,
  { price, stock }: { price: string; stock: string },
  seenStock: string,
): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `UPDATE products SET price = $3, stock = $4
     WHERE seller_id = $1 AND id = $2 AND stock = $5`,
    [sellerId, id, price, stock, seenStock],
  );
  return rowCount === 1;
}

/** Прежнее фото удаляется только после успешной записи нового. */
export async function updateDetails(
  sellerId: string,
  id: string,
  { name, description, minOrder, photo }: DetailsInput,
): Promise<"saved" | "duplicate" | "not-found"> {
  const newKey = photo ? await savePhoto(photo) : null;

  try {
    const { rows } = await getPool().query<{ oldKey: string }>(
      `UPDATE products AS product
       SET name = $3, description = $4, min_order = $5,
         photo_key = COALESCE($6, old.photo_key)
       FROM (
         SELECT id, photo_key FROM products
         WHERE seller_id = $1 AND id = $2 FOR UPDATE
       ) AS old
       WHERE product.id = old.id
       RETURNING old.photo_key AS "oldKey"`,
      [sellerId, id, name, description, minOrder, newKey],
    );
    const unused = rows[0] ? newKey && rows[0].oldKey : newKey;
    // Товар уже сохранён: лишний файл не повод показывать продавцу ошибку.
    if (unused) await deletePhoto(unused).catch(console.error);
    return rows[0] ? "saved" : "not-found";
  } catch (error) {
    if (newKey) await deletePhoto(newKey);
    if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
      return "duplicate";
    }
    throw error;
  }
}

export async function setPaused(
  sellerId: string,
  id: string,
  paused: boolean,
): Promise<void> {
  await getPool().query(
    "UPDATE products SET status = $3 WHERE seller_id = $1 AND id = $2",
    [sellerId, id, paused ? "paused" : "published"],
  );
}
