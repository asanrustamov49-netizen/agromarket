import { CountBadge } from "@/components/ui/count-badge";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { countFavorites } from "../server/favorites";

export async function FavoritesBadge() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <CountBadge count={await countFavorites(user.id)} label="Сохранено" />;
}
