import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { offerProblem } from "@/modules/products/availability";
import { findForSale } from "@/modules/products/server/stock";
import { getCartQuantity } from "../server/cart";
import { AddToCart } from "./add-to-cart";

/** Гость видит вход, продавец — пометку, покупатель — выбор количества. */
export async function BuyBox({ productId }: { productId: string }) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link
        href={`/login?product=${productId}`}
        className={`mt-7 ${buttonStyles()}`}
      >
        Войти и заказать
      </Link>
    );
  }

  const [[product], inCart] = await Promise.all([
    findForSale(user.id, [productId]),
    getCartQuantity(user.id, productId),
  ]);
  if (!product) return null;

  const problem = offerProblem(product);
  if (problem) {
    return (
      <p className="mt-7 rounded-control bg-tint px-4 py-3 text-primary-deep">
        {problem}
      </p>
    );
  }
  return <AddToCart product={product} inCart={inCart} />;
}
