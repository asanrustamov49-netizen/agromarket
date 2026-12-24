import "server-only";
import { randomUUID } from "node:crypto";
import { getPool } from "@/lib/db";
import { deletePhoto, putPhoto } from "@/lib/storage";
import type { ProductInput } from "../schemas";
import type { OwnProduct } from "../types";

const columns = `id, name, photo_key AS "photoKey", unit, price, stock, status`;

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
  | { id: string }
  | { problem: "duplicate" | "closed-category" };

export async function createProduct(
  sellerId: string,
  { photo, ...product }: ProductInput,
): Promise<CreateResult> {
  const { rows: open } = await getPool().query(
    "SELECT 1 FROM categories WHERE slug = $1 AND is_open",
    [product.categorySlug],
  );
  if (open.length === 0) return { problem: "closed-category" };

  const photoKey = `${randomUUID()}.jpg`;
  await putPhoto(photoKey, new Uint8Array(await photo.arrayBuffer()));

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

export async function updateOffer(
  sellerId: string,
  id: string,
  { price, stock }: { price: string; stock: string },
): Promise<void> {
  await getPool().query(
    "UPDATE products SET price = $3, stock = $4 WHERE seller_id = $1 AND id = $2",
    [sellerId, id, price, stock],
  );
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
