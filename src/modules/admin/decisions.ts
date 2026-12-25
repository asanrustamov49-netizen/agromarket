/** Что решает администратор. Те же слова попадают в журнал. */
export const decisions = [
  "product.restored",
  "product.kept",
  "product.featured",
  "product.unfeatured",
  "shop.suspended",
  "shop.restored",
  "shop.kept",
  "user.blocked",
  "user.unblocked",
] as const;

export type Decision = (typeof decisions)[number];

export type AuditAction = Decision | "product.hidden" | "order.cancelled";

export const actionLabels: Record<AuditAction, string> = {
  "product.hidden": "Товар скрыт из-за жалоб",
  "product.restored": "Товар возвращён в продажу",
  "product.kept": "Товар оставлен скрытым",
  "product.featured": "Товар добавлен в «Популярное»",
  "product.unfeatured": "Товар убран из «Популярного»",
  "shop.suspended": "Магазин приостановлен",
  "shop.restored": "Магазин возвращён",
  "shop.kept": "Магазин оставлен приостановленным",
  "user.blocked": "Человек заблокирован",
  "user.unblocked": "Человек разблокирован",
  "order.cancelled": "Заказ отменён",
};
