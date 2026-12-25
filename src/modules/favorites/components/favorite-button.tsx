import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { isFavorite } from "../server/favorites";
import { HeartButton } from "./heart-button";
import { heartStyles } from "./heart-styles";

export async function FavoriteButton({ productId }: { productId: string }) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link
        href={`/login?product=${productId}`}
        aria-label="Войти и добавить в избранное"
        title="Войти и добавить в избранное"
        className={heartStyles}
      >
        <Icon name="heart" />
      </Link>
    );
  }
  return (
    <HeartButton
      productId={productId}
      isFavorite={await isFavorite(user.id, productId)}
    />
  );
}
