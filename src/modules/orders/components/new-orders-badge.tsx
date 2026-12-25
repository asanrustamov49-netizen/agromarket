import { CountBadge } from "@/components/ui/count-badge";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { countNewOrders } from "../server/orders";

/** Продавец узнаёт о заказе на любой странице сайта. */
export async function NewOrdersBadge() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <CountBadge count={await countNewOrders(user.id)} label="Новых заказов" />
  );
}
