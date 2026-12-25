import "server-only";
import { getPool } from "@/lib/db";
import type { AuditAction } from "../decisions";
import {
  pageBounds,
  pickFilter,
  toPage,
  type ListParams,
  type Page,
} from "../params";

export type AuditEntry = {
  id: string;
  action: AuditAction;
  subjectId: string;
  /** Название товара или магазина, имя человека, номер заказа. */
  subject: string;
  /** Пусто — решил сам сайт. */
  actor: string | null;
  createdAt: Date;
};

const filters: Record<string, string> = {
  site: "actor_id IS NULL",
  admin: "actor_id IS NOT NULL",
};

const feed = `SELECT entry.id, action, subject_id AS "subjectId", actor_id,
    COALESCE(products.name, sellers.name, subject_user.name,
      '№ ' || orders.number, 'Удалено') AS subject,
    actor.name AS actor, entry.created_at AS "createdAt"
  FROM audit_log AS entry
  LEFT JOIN users AS actor ON actor.id = actor_id
  LEFT JOIN products ON products.id = subject_id
  LEFT JOIN sellers ON sellers.id = subject_id
  LEFT JOIN users AS subject_user ON subject_user.id = subject_id
  LEFT JOIN seller_orders ON seller_orders.id = subject_id
  LEFT JOIN orders ON orders.id = order_id`;

/** Журнал только читается: менять и удалять записи негде. */
export async function listAudit({
  q,
  show,
  page,
}: ListParams): Promise<Page<AuditEntry>> {
  const { rows } = await getPool().query<AuditEntry>(
    `SELECT * FROM (${feed}) AS feed
     WHERE ${pickFilter(filters, show)}
       AND ($1 = '' OR strpos(lower(concat_ws(' ', subject, actor)), lower($1)) > 0)
     ORDER BY "createdAt" DESC, id DESC LIMIT $2 OFFSET $3`,
    [q, ...pageBounds(page)],
  );
  return toPage(rows);
}
