import { formatSom } from "@/lib/format/money";
import { getOrderStats, STATS_DAYS } from "../server/stats";

/** Пока заказов нет, продавцу показывать нечего. */
export async function OrderStats({ sellerId }: { sellerId: string }) {
  const { completed, active, stopped } = await getOrderStats(sellerId);
  if (completed.count + active.count + stopped.count === 0) return null;

  return (
    <section className="mt-6 panel px-5 py-4 md:mt-8 md:px-7 md:py-5">
      <h2 className="text-base font-medium text-muted">
        Заказы за {STATS_DAYS} дней
      </h2>
      <dl className="mt-1 grid gap-x-10 md:grid-cols-3">
        {[
          { label: "Выдано", ...completed },
          { label: "В работе", ...active },
          { label: "Отменено и отклонено", ...stopped },
        ].map(({ label, count, total }) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4 py-1.5 md:flex-col md:justify-start md:gap-0"
          >
            <dt>
              {label}: <span className="font-semibold">{count}</span>
            </dt>
            <dd className="text-xl font-semibold tracking-tight tabular-nums md:text-3xl">
              {formatSom(total)} сом
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
