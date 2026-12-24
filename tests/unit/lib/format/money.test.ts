import { expect, test } from "vitest";
import { formatSom } from "@/lib/format/money";

test.each([
  ["30.00", "30"],
  ["12.50", "12,5"],
  ["3250.00", "3 250"],
])("сумма %s показывается как %s", (amount, expected) => {
  expect(formatSom(amount).replace(/\s/g, " ")).toBe(expected);
});

test.each(["", "abc", "NaN"])("сумма %j отклоняется", (amount) => {
  expect(() => formatSom(amount)).toThrow("Некорректная сумма");
});
