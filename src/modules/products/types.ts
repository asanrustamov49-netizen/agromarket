import type { Unit } from "./units";

export type ProductTemplate = {
  name: string;
  categorySlug: string;
  unit: Unit;
};

export type OwnProduct = {
  id: string;
  name: string;
  description: string | null;
  photoKey: string;
  unit: Unit;
  price: string;
  stock: string;
  minOrder: string | null;
  status: "published" | "paused";
  /** Скрыт системой по жалобам: продавец вернуть его не может. */
  isHidden: boolean;
};

/** Товар глазами покупателя в корзине и заказе: всегда свежие данные. */
export type ProductForSale = {
  productId: string;
  name: string;
  photoKey: string;
  unit: Unit;
  price: string;
  stock: string;
  minOrder: string | null;
  isOnSale: boolean;
  /** Покупать у самого себя нельзя (D-02). */
  isOwn: boolean;
  sellerId: string;
  shop: string;
  pickupPlace: string;
  region: string;
};
