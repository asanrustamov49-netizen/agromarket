import Image from "next/image";
import Link from "next/link";
import { formatDateTime } from "@/lib/format/date";
import { formatSom } from "@/lib/format/money";
import { amountDue } from "../amount-due";
import type { CustomerOrder } from "../server/orders";
import { statusLabel } from "../statuses";
import { photoUrl } from "@/modules/products/photo-url";
import { StatusTrack } from "./status-track";

/** Заказ узнают по фото товаров, а не по номеру. */
export function OrderCard({ order }: { order: CustomerOrder }) {
  return (
    <Link
      href={`/orders/${order.id}`}
      className="group flex h-full flex-col gap-3 panel p-4 md:p-5 transition-colors hover:border-primary active:bg-surface"
    >
      <span className="flex items-baseline justify-between gap-4">
        <span>
          <span className="block text-xl font-semibold group-hover:text-primary">
            № {order.number}
          </span>
          <span className="block text-base text-muted">
            {formatDateTime(order.createdAt)}
          </span>
        </span>
        <span className="shrink-0 text-xl font-semibold tabular-nums">
          {formatSom(amountDue(order.parts))} сом
        </span>
      </span>
      {order.parts.map((part) => (
        <span key={part.id} className="flex items-center gap-3">
          <PartPhoto items={part.items} />
          <span className="min-w-0 flex-1">
            <span className="block wrap-anywhere">{part.shop}</span>
            <StatusTrack
              status={part.status}
              label={statusLabel("customer", part.status, part.cancelledBy)}
            />
          </span>
        </span>
      ))}
    </Link>
  );
}

/** Первый товар продавца; остальные посчитаны, чтобы фото не теснили текст. */
function PartPhoto({ items }: Pick<CustomerOrder["parts"][number], "items">) {
  const [first] = items;
  if (!first) return null;

  return (
    <span className="relative shrink-0">
      <Image
        src={photoUrl(first.photoKey)}
        alt={first.name}
        width={128}
        height={128}
        className="size-16 rounded-control bg-surface object-cover"
      />
      {items.length > 1 && (
        <span className="absolute right-1 bottom-1 rounded-control bg-background px-1.5 text-sm font-semibold">
          <span className="sr-only">и ещё </span>+{items.length - 1}
        </span>
      )}
    </span>
  );
}
