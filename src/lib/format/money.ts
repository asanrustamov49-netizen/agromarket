const formatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

/** Сумма в сомах для показа. Принимает строку NUMERIC из базы, расчёты здесь не делать. */
export function formatSom(amount: string): string {
  const value = Number(amount);
  if (amount.trim() === "" || !Number.isFinite(value)) {
    throw new Error(`Некорректная сумма: "${amount}"`);
  }
  return formatter.format(value);
}
