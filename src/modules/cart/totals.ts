/** Деньги считаем в целых тыйынах: дробные числа теряют точность. */
const toTyiyn = (som: string) => BigInt(Math.round(Number(som) * 100));

const toSom = (tyiyn: bigint) => {
  const digits = tyiyn.toString().padStart(3, "0");
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
};

/** Цена × количество с округлением до тыйына, как `round()` в базе. */
export function lineAmount(price: string, quantity: string): string {
  const tenths = BigInt(Math.round(Number(quantity) * 10));
  return toSom((toTyiyn(price) * tenths + BigInt(5)) / BigInt(10));
}

export const sumAmounts = (amounts: string[]): string =>
  toSom(amounts.reduce((sum, amount) => sum + toTyiyn(amount), BigInt(0)));
