import Link from "next/link";
import { formatDateTime } from "@/lib/format/date";
import { describe } from "../describe";
import type { Notification } from "../server/notifications";
import { NewMark } from "./new-mark";

export function NotificationList({ items }: { items: Notification[] }) {
  return (
    <ul className="panel px-4 md:px-6">
      {items.map((item) => {
        const { title, details, href } = describe(item);
        return (
          <li key={item.id} className="border-b border-border last:border-b-0">
            <Link
              href={href}
              className="group flex flex-wrap items-baseline justify-between gap-x-8 py-4"
            >
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium group-hover:text-primary">
                  {title}
                  <NewMark isNew={item.isNew} />
                </span>
                <span className="block text-muted wrap-anywhere">
                  {details}
                </span>
                {item.kind === "order" && item.reason && (
                  <span className="block text-muted">
                    Причина: {item.reason}
                  </span>
                )}
              </span>
              <time
                dateTime={item.createdAt.toISOString()}
                className="text-base text-muted"
              >
                {formatDateTime(item.createdAt)}
              </time>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
