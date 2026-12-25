import "server-only";
import { photoUrl } from "@/modules/products/photo-url";
import { units } from "@/modules/products/units";
import type { Suggestions } from "../suggestions";
import { countMatches, listProducts } from "./listing";
import { summarizeCategories } from "./summary";

const PRODUCTS = 5;

/** Без запроса — все категории и популярное, с запросом — только подходящее. */
export async function suggest(search: string): Promise<Suggestions> {
  const [categories, products] = await Promise.all([
    search ? countMatches(search) : summarizeCategories(),
    listProducts(
      search
        ? { search, limit: PRODUCTS }
        : { isFeatured: true, inStock: true, limit: PRODUCTS },
    ),
  ]);

  return {
    categories: categories.map(({ slug, name, count }) => ({
      slug,
      name,
      count,
    })),
    products: products.map(({ id, name, region, price, unit, photoKey }) => ({
      id,
      name,
      region,
      price,
      unit: units[unit].label,
      photo: photoUrl(photoKey),
    })),
  };
}
