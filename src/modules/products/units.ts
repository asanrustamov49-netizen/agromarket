export const units = {
  kg: { label: "кг", step: 0.5 },
  pcs: { label: "шт", step: 1 },
} as const;

export type Unit = keyof typeof units;

const formatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });

/** «300 кг»: число из базы приходит строкой NUMERIC. */
export const formatAmount = (amount: string, unit: Unit): string =>
  `${formatter.format(Number(amount))}\u00a0${units[unit].label}`;
