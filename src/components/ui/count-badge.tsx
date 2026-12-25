type CountBadgeProps = { count: number; label: string };

/** Число в меню: сколько товаров в корзине или новых заказов. */
export function CountBadge({ count, label }: CountBadgeProps) {
  if (count === 0) return null;
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-foreground tabular-nums">
      <span className="sr-only">{label}: </span>
      {count > 99 ? "99+" : count}
    </span>
  );
}
