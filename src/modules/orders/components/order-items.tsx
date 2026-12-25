import Image from "next/image";
import { formatSom } from "@/lib/format/money";
import { formatAmount } from "@/modules/products/units";
import { photoUrl } from "@/modules/products/photo-url";
import type { OrderItem } from "../server/orders";

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={item.productId} className="flex items-center gap-4 py-3">
          <Image
            src={photoUrl(item.photoKey)}
            alt=""
            width={128}
            height={128}
            className="size-16 shrink-0 rounded-control bg-surface object-cover"
          />
          <span className="min-w-0 flex-1 wrap-anywhere">
            <span className="block font-medium">{item.name}</span>
            <span className="block text-base text-muted">
              {formatAmount(item.quantity, item.unit)} × {formatSom(item.price)}{" "}
              сом
            </span>
          </span>
          <span className="shrink-0 font-semibold tabular-nums">
            {formatSom(item.amount)} сом
          </span>
        </li>
      ))}
    </ul>
  );
}
