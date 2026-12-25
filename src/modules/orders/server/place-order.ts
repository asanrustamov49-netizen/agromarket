import "server-only";
import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { withTransaction } from "@/lib/db";
import {
  buyable,
  groupByShop,
  seenLine,
  type CartItem,
} from "@/modules/cart/cart";
import { listCart, removeCartItems } from "@/modules/cart/server/cart";
import { sumAmounts } from "@/modules/cart/totals";
import { takeStock } from "@/modules/products/server/stock";
import type { CheckoutInput } from "../schemas";

export type PlaceOrderResult =
  | { id: string }
  /** Названия товаров, которые изменились, пока покупатель смотрел корзину. */
  | { changed: string[] };

function findChanges(cart: CartItem[], seen: string[]): string[] | undefined {
  const lines = new Set(seen);
  const toBuy = buyable(cart);
  if (
    toBuy.length === lines.size &&
    toBuy.every((item) => lines.has(seenLine(item)))
  ) {
    return undefined;
  }
  const seenIds = new Set(seen.map((line) => line.split("|")[0]));
  return cart
    .filter((item) =>
      item.problem ? seenIds.has(item.productId) : !lines.has(seenLine(item)),
    )
    .map(({ name }) => name);
}

/**
 * Весь заказ — одна транзакция: либо созданы все части и списаны остатки,
 * либо не изменилось ничего. Цены и количество берутся только из базы.
 */
export async function placeOrder(
  customerId: string,
  checkout: CheckoutInput,
  seen: string[],
): Promise<PlaceOrderResult> {
  return withTransaction(async (client) => {
    // Заказы одного покупателя идут по очереди: двойное нажатие увидит первый.
    await client.query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE", [
      customerId,
    ]);
    const { rows: placed } = await client.query<{ id: string }>(
      "SELECT id FROM orders WHERE customer_id = $1 AND idempotency_key = $2",
      [customerId, checkout.key],
    );
    if (placed[0]) return placed[0];

    const cart = await listCart(customerId, client);
    const items = buyable(cart);
    const changed = findChanges(cart, seen);
    if (changed || items.length === 0) return { changed: changed ?? [] };

    const id = await insertOrder(client, customerId, checkout, items);
    await takeStock(client, items);
    await removeCartItems(
      customerId,
      items.map(({ productId }) => productId),
      client,
    );
    return { id };
  });
}

async function insertOrder(
  client: PoolClient,
  customerId: string,
  { key, name, phone }: CheckoutInput,
  items: CartItem[],
): Promise<string> {
  const { rows } = await client.query<{ id: string }>(
    `INSERT INTO orders
       (customer_id, idempotency_key, customer_name, customer_phone, total)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [customerId, key, name, phone, sumAmounts(items.map((i) => i.amount))],
  );
  const orderId = rows[0].id;

  const parts = groupByShop(items).map((shopItems) => ({
    id: randomUUID(),
    items: shopItems,
    ...shopItems[0],
    total: sumAmounts(shopItems.map(({ amount }) => amount)),
  }));
  await client.query(
    `INSERT INTO seller_orders
       (order_id, id, seller_id, shop_name, region_name, pickup_place, total)
     SELECT $1, * FROM unnest(
       $2::uuid[], $3::uuid[], $4::text[], $5::text[], $6::text[], $7::numeric[])`,
    [
      orderId,
      parts.map((part) => part.id),
      parts.map((part) => part.sellerId),
      parts.map((part) => part.shop),
      parts.map((part) => part.region),
      parts.map((part) => part.pickupPlace),
      parts.map((part) => part.total),
    ],
  );

  const lines = parts.flatMap((part) =>
    part.items.map((item) => ({ ...item, partId: part.id })),
  );
  await client.query(
    `INSERT INTO order_items
       (seller_order_id, product_id, name, unit, price, quantity, amount)
     SELECT * FROM unnest(
       $1::uuid[], $2::uuid[], $3::text[], $4::text[],
       $5::numeric[], $6::numeric[], $7::numeric[])`,
    [
      lines.map((line) => line.partId),
      lines.map((line) => line.productId),
      lines.map((line) => line.name),
      lines.map((line) => line.unit),
      lines.map((line) => line.price),
      lines.map((line) => line.quantity),
      lines.map((line) => line.amount),
    ],
  );
  return orderId;
}
