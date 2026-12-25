import { StatusTag, type StatusTone } from "@/components/ui/status-tag";
import {
  isStopped,
  statusLabel,
  type SellerOrderStatus,
} from "@/modules/orders/statuses";
import type { AdminOrder } from "../server/orders";

function toneOf(status: SellerOrderStatus): StatusTone {
  if (isStopped(status)) return "bad";
  if (status === "pending_confirmation") return "waiting";
  return status === "completed" ? "quiet" : "good";
}

type Props = { order: Pick<AdminOrder, "status" | "cancelledBy"> };

export function OrderStatus({ order: { status, cancelledBy } }: Props) {
  return (
    <StatusTag tone={toneOf(status)}>
      {statusLabel("admin", status, cancelledBy)}
    </StatusTag>
  );
}
