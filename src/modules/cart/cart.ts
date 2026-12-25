import { quantityProblem } from "@/modules/products/availability";
import type { ProductForSale } from "@/modules/products/types";
import { lineAmount } from "./totals";

export type CartItem = ProductForSale & {
  quantity: string;
  amount: string;
  /** Позиция с проблемой видна в корзине, но в сумму и заказ не входит. */
  problem?: string;
};

export function toCartItem(
  product: ProductForSale,
  quantity: string,
): CartItem {
  return {
    ...product,
    quantity,
    amount: lineAmount(product.price, quantity),
    problem: quantityProblem(quantity, product),
  };
}

export const buyable = (items: CartItem[]) =>
  items.filter(({ problem }) => !problem);

export function groupByShop<Item extends { sellerId: string }>(
  items: Item[],
): Item[][] {
  const shops = new Map<string, Item[]>();
  for (const item of items) {
    const shop = shops.get(item.sellerId);
    if (shop) shop.push(item);
    else shops.set(item.sellerId, [item]);
  }
  return [...shops.values()];
}

/** Что покупатель видел на экране: по этой записи сервер замечает изменения. */
export const seenLine = ({ productId, quantity, price }: CartItem) =>
  `${productId}|${quantity}|${price}`;
