const rules = new Intl.PluralRules("ru-RU");

/** «1 товар», «3 товара», «11 товаров». */
export function formatCount(
  count: number,
  [one, few, many]: readonly [string, string, string],
): string {
  const form = rules.select(count);
  const word = form === "one" ? one : form === "few" ? few : many;
  return `${count}\u00a0${word}`;
}
