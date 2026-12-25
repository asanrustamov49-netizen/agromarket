export const units = {
  kg: { label: "кг", step: 0.5 },
  pcs: { label: "шт", step: 1 },
} as const;

export type Unit = keyof typeof units;

export const isWholeStep = (value: string, unit: Unit) =>
  Number(value) % units[unit].step === 0;

export const stepError = (unit: Unit) =>
  unit === "kg"
    ? "Можно с шагом 0,5 кг, например 12,5"
    : "Штуки бывают только целыми";

const formatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });

/** 120.00 → 120, 95.50 → 95,5: так, как число написал бы человек. */
export const toInput = (value: string): string =>
  String(Number(value)).replace(".", ",");

/** «300 кг»: число из базы приходит строкой NUMERIC. */
export const formatAmount = (amount: string, unit: Unit): string =>
  `${formatter.format(Number(amount))}\u00a0${units[unit].label}`;
