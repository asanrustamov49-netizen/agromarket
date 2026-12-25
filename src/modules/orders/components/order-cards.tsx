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
  const photos = order.parts.flatMap(({ items }) => items).slice(0, 4);

  return (
    <Link
      href={`/orders/${order.id}`}
      className="group flex h-full flex-col gap-4 panel p-5 transition-colors hover:border-primary active:bg-surface"
    >
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-xl font-semibold group-hover:text-primary">
          № {order.number}
        </span>
        <span className="text-xl font-semibold tabular-nums">
          {formatSom(amountDue(order.parts))} сом
        </span>
      </span>
      <span className="flex gap-2">
        {photos.map(({ productId, name, photoKey }) => (
          <Image
            key={productId}
            src={photoUrl(photoKey)}
            alt={name}
            width={128}
            height={128}
            className="size-16 rounded-control bg-surface object-cover"
          />
        ))}
      </span>
      {order.parts.map((part) => (
        <span key={part.id} className="block">
          <span className="block wrap-anywhere">{part.shop}</span>
          <StatusTrack
            status={part.status}
            label={statusLabel("customer", part.status, part.cancelledBy)}
          />
        </span>
      ))}
      <span className="mt-auto text-base text-muted">
        {formatDateTime(order.createdAt)}
      </span>
    </Link>
  );
}
