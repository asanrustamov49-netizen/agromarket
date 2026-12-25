import Image from "next/image";
import { Icon } from "@/components/ui/icon";
import { formatDateTime } from "@/lib/format/date";
import { complaintReasons } from "@/modules/products/complaints";
import { photoUrl } from "@/modules/products/photo-url";
import type { Case } from "../server/overview";
import { DecisionButton } from "./decision-button";

function explain({ kind, byAdmin, complaints }: Case): string[] {
  if (kind === "shop") {
    return [
      byAdmin ? "Приостановлен администратором" : "Не ответил на заказы подряд",
    ];
  }
  return complaints.map(
    ({ reason, count }) => `${complaintReasons[reason]}: ${count}`,
  );
}

type CaseListProps = { cases: Case[]; isDecided: boolean };

/** То, что сайт остановил сам: человеку остаётся вернуть или оставить. */
export function CaseList({ cases, isDecided }: CaseListProps) {
  return (
    <ul className="panel px-4 md:px-6">
      {cases.map((item) => {
        const { id, kind, name, photoKey, shop, products, stoppedAt } = item;
        const isShop = kind === "shop";
        return (
          <li
            key={id}
            className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border last:border-b-0 py-4"
          >
            <div className="flex min-w-0 flex-[1_1_18rem] gap-4">
              {photoKey ? (
                <Image
                  src={photoUrl(photoKey)}
                  alt=""
                  width={144}
                  height={144}
                  className="size-18 shrink-0 rounded-control bg-surface object-cover"
                />
              ) : (
                <span className="grid size-18 shrink-0 place-items-center rounded-control bg-tint text-primary">
                  <Icon name="shop" />
                </span>
              )}
              <div className="min-w-0">
                <h3 className="font-semibold wrap-anywhere">{name}</h3>
                {explain(item).map((line) => (
                  <p key={line} className="text-base">
                    {line}
                  </p>
                ))}
                <p className="text-base text-muted wrap-anywhere">
                  {isShop ? `Товаров скрыто: ${products}` : `Магазин «${shop}»`}
                </p>
                <p className="text-base text-muted">
                  {formatDateTime(stoppedAt)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-start gap-2 max-md:w-full max-md:*:flex-auto max-md:[&_button]:w-full">
              <DecisionButton
                decision={isShop ? "shop.restored" : "product.restored"}
                subjectId={id}
                subject={name}
                label="Вернуть"
                variant={isDecided ? "outline" : "primary"}
              />
              {!isDecided && (
                <DecisionButton
                  decision={isShop ? "shop.kept" : "product.kept"}
                  subjectId={id}
                  subject={name}
                  label="Не возвращать"
                />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
