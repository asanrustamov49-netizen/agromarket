import "server-only";
import { getPool } from "@/lib/db";
import { inSale, visible } from "./listing";

export type PublicPage = { path: string; updatedAt: Date };

/** Протокол разрешает 50 000 адресов в файле, с запасом хватает и этого. */
const LIMIT = 10_000;

/** Страницы, которые гость может открыть и на которых есть товар. */
export async function listPublicPages(): Promise<PublicPage[]> {
  const { rows } = await getPool().query<PublicPage>(
    `(SELECT '/sellers/' || seller.id AS path, max(product.updated_at) AS "updatedAt"
      ${inSale} GROUP BY seller.id ORDER BY seller.id LIMIT $1)
     UNION ALL
     (SELECT '/product/' || product.id, product.updated_at
      ${visible} ORDER BY product.created_at DESC, product.id LIMIT $1)`,
    [LIMIT],
  );
  return rows;
}
