import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { formatPhone } from "../phone";

/** Звонок одним нажатием: главный способ договориться о заказе. */
export function CallLink({ phone }: { phone: string }) {
  return (
    <a
      href={`tel:${phone}`}
      className={`${buttonStyles("soft")} self-start tabular-nums max-md:w-full`}
    >
      <Icon name="phone" />
      <span className="sr-only">Позвонить: </span>
      {formatPhone(phone)}
    </a>
  );
}
