/** Продавец отвечает в этот срок, иначе заказ отменяется сам (D-05). */
export const ANSWER_HOURS = 48;
export const REMIND_AFTER_HOURS = 24;

const HOUR = 60 * 60 * 1000;
export const answerDeadline = (createdAt: Date) =>
  new Date(createdAt.getTime() + ANSWER_HOURS * HOUR);

/** Состояния части заказа у одного продавца. Доставки нет, только самовывоз. */
const statuses = {
  pending_confirmation: "Ждёт ответа продавца",
  accepted: "Продавец принял заказ",
  preparing: "Продавец собирает заказ",
  ready_for_pickup: "Можно забирать",
  completed: "Получен",
  rejected: "Продавец отклонил заказ",
  cancelled: "Заказ отменён",
} as const;

export type SellerOrderStatus = keyof typeof statuses;

/** Те же состояния словами для продавца. */
const sellerStatuses: Record<SellerOrderStatus, string> = {
  pending_confirmation: "Новый заказ",
  accepted: "Принят",
  preparing: "Собираете",
  ready_for_pickup: "Ждёт покупателя",
  completed: "Выдан",
  rejected: "Вы отклонили",
  cancelled: "Отменён",
};

/** Обычный путь заказа по порядку. */
export const path: readonly SellerOrderStatus[] = [
  "pending_confirmation",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "completed",
];

export type CancelledBy = "customer" | "seller" | "system" | "admin";
/** Кто читает статус. */
type Reader = "customer" | "seller" | "admin";

/** Отмена звучит по-разному: важно, кто отменил и кто читает. */
const cancelLabels: Record<Reader, Record<CancelledBy, string>> = {
  customer: {
    customer: "Вы отменили заказ",
    seller: "Продавец отменил заказ",
    system: "Отменён: продавец не ответил",
    admin: "Администратор отменил заказ",
  },
  seller: {
    customer: "Покупатель отменил",
    seller: "Вы отменили",
    system: "Отменён: вы не ответили вовремя",
    admin: "Администратор отменил",
  },
  admin: {
    customer: "Отменил покупатель",
    seller: "Отменил продавец",
    system: "Отменён: продавец не ответил",
    admin: "Отменил администратор",
  },
};

export function statusLabel(
  reader: Reader,
  status: SellerOrderStatus,
  cancelledBy: CancelledBy | null,
): string {
  if (status === "cancelled" && cancelledBy) {
    return cancelLabels[reader][cancelledBy];
  }
  return (reader === "seller" ? sellerStatuses : statuses)[status];
}

export const isStopped = (status: SellerOrderStatus) =>
  status === "rejected" || status === "cancelled";

type Move = {
  from: readonly SellerOrderStatus[];
  to: SellerOrderStatus;
  by: CancelledBy;
};

/** Все разрешённые переходы. Чего здесь нет, того сделать нельзя. */
export const moves = {
  accept: { from: ["pending_confirmation"], to: "accepted", by: "seller" },
  reject: { from: ["pending_confirmation"], to: "rejected", by: "seller" },
  prepare: { from: ["accepted"], to: "preparing", by: "seller" },
  ready: { from: ["preparing"], to: "ready_for_pickup", by: "seller" },
  complete: { from: ["ready_for_pickup"], to: "completed", by: "seller" },
  cancel: { from: ["pending_confirmation"], to: "cancelled", by: "customer" },
  withdraw: {
    from: ["accepted", "preparing", "ready_for_pickup"],
    to: "cancelled",
    by: "seller",
  },
  expire: { from: ["pending_confirmation"], to: "cancelled", by: "system" },
  override: {
    from: ["pending_confirmation", "accepted", "preparing", "ready_for_pickup"],
    to: "cancelled",
    by: "admin",
  },
} as const satisfies Record<string, Move>;

export type MoveName = keyof typeof moves;

/** Готовые причины: продавцу не нужно писать, покупателю всё понятно. */
export const rejectReasons = {
  "sold-out": "Товар закончился",
  spoiled: "Товар испортился",
  "no-contact": "Не удалось дозвониться до покупателя",
  busy: "Сейчас нет возможности собрать заказ",
} as const;

/** После принятия отменяет только продавец, в том числе по просьбе (D-06). */
export const withdrawReasons = {
  asked: "Покупатель попросил отменить",
  ...rejectReasons,
  "no-show": "Покупатель не приехал",
} as const;

/** Причины отмены администратором. Их видят и покупатель, и продавец. */
export const overrideReasons = {
  customer: "По просьбе покупателя",
  seller: "По просьбе продавца",
  silent: "Продавец не выполняет заказ",
  fraud: "Подозрение на обман",
} as const;
