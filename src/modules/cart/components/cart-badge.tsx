import { CountBadge } from "@/components/ui/count-badge";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { countCart } from "../server/cart";

export async function CartBadge() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <CountBadge count={await countCart(user.id)} label="Товаров" />;
}
