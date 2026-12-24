import type { Unit } from "./units";

export type ProductTemplate = { name: string; categorySlug: string; unit: Unit };

export type OwnProduct = {
  id: string;
  name: string;
  photoKey: string;
  unit: Unit;
  price: string;
  stock: string;
  status: "published" | "paused";
};
