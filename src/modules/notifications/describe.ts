import { formatSom } from "@/lib/format/money";
import {
  ANSWER_HOURS,
  isStopped,
  REMIND_AFTER_HOURS,
  statusLabel,
} from "@/modules/orders/statuses";
import type { Notification } from "./server/notifications";

/** Заголовок, пояснение и адрес, куда ведёт уведомление. */
export function describe(notification: Notification) {
  if (notification.kind === "reminder") {
    return {
      title: "Заказ ждёт ответа",
      details: `Заказ № ${notification.number} отменится сам, если не ответить за ${ANSWER_HOURS - REMIND_AFTER_HOURS} часа`,
      href: "/seller/orders",
    };
  }
  if (notification.kind === "hidden") {
    return {
      title: "Товар скрыт из-за жалоб",
      details: notification.name,
      href: `/seller/products/${notification.subjectId}`,
    };
  }
  if (notification.kind === "suspended") {
    return {
      title: "Магазин приостановлен",
      details: notification.byAdmin
        ? "Так решил администратор"
        : "Вы не ответили на несколько заказов подряд",
      href: "/seller",
    };
  }
  const { audience, status, subjectId, number, name, total } = notification;
  const title = statusLabel(audience, status, notification.cancelledBy);
  if (audience === "customer") {
    return {
      title,
      details: `Заказ № ${number}, ${name}`,
      href: `/orders/${subjectId}`,
    };
  }
  return {
    title,
    details: `Заказ № ${number}, ${formatSom(total)} сом`,
    href: isStopped(status) ? "/seller/orders?show=finished" : "/seller/orders",
  };
}

/** Уведомление для окна у колокольчика: дата после передачи становится строкой. */
export type RecentNotification = {
  id: string;
  title: string;
  details: string;
  href: string;
  /** О покупке человека или о его магазине. */
  about: "purchase" | "shop";
  createdAt: string;
  isNew: boolean;
};

export const toRecent = (notification: Notification): RecentNotification => ({
  ...describe(notification),
  id: notification.id,
  about:
    notification.kind === "order" && notification.audience === "customer"
      ? "purchase"
      : "shop",
  createdAt: notification.createdAt.toISOString(),
  isNew: notification.isNew,
});
