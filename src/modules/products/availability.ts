import type { ProductForSale } from "./types";
import { formatAmount, isWholeStep, stepError, units } from "./units";

type Offer = Pick<
  ProductForSale,
  "unit" | "stock" | "minOrder" | "isOnSale" | "isOwn"
>;

export const minQuantity = ({ unit, minOrder }: Offer): string =>
  minOrder ?? String(units[unit].step);

/** Причина, по которой товар нельзя купить ни в каком количестве. */
export function offerProblem(offer: Offer): string | undefined {
  if (offer.isOwn) return "Это ваш товар";
  if (!offer.isOnSale) return "Товар снят с продажи";
  if (Number(offer.stock) < Number(minQuantity(offer))) return "Нет в наличии";
}

/** Одно правило для кнопки, корзины и создания заказа. */
export function quantityProblem(
  quantity: string,
  offer: Offer,
): string | undefined {
  const problem = offerProblem(offer);
  if (problem) return problem;

  const { unit, stock } = offer;
  const min = minQuantity(offer);
  if (!isWholeStep(quantity, unit)) return stepError(unit);
  if (Number(quantity) < Number(min)) {
    return `Можно заказать от ${formatAmount(min, unit)}`;
  }
  if (Number(quantity) > Number(stock)) {
    return `Осталось только ${formatAmount(stock, unit)}`;
  }
}
