import { sumAmounts } from "@/modules/cart/totals";
import { isStopped, type SellerOrderStatus } from "./statuses";

type Part = { status: SellerOrderStatus; total: string };

/** Сколько платить: отменённые и отклонённые части не считаются. */
export const amountDue = (parts: Part[]): string =>
  sumAmounts(
    parts.filter(({ status }) => !isStopped(status)).map(({ total }) => total),
  );
