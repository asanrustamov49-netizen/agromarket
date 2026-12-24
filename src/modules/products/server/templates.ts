import "server-only";
import { getPool } from "@/lib/db";
import type { ProductTemplate } from "../types";

/** Шаблоны закрытой категории пропадают вместе с ней. */
export async function listTemplates(): Promise<ProductTemplate[]> {
  const { rows } = await getPool().query<ProductTemplate>(
    `SELECT template.name, category_slug AS "categorySlug", unit
     FROM product_templates AS template
     JOIN categories ON slug = category_slug
     WHERE is_open
     ORDER BY sort_order, template.name`,
  );
  return rows;
}
