import { expect, test } from "vitest";
import { lineAmount, sumAmounts } from "@/modules/cart/totals";
import { quantityProblem } from "@/modules/products/availability";

test("сумма строки округляется до тыйына, итог складывается из строк", () => {
  expect(lineAmount("120.00", "2.5")).toBe("300.00");
  expect(lineAmount("0.01", "0.5")).toBe("0.01");
  expect(lineAmount("33.33", "1.5")).toBe("50.00");
  expect(lineAmount("9999999.99", "9999999.5")).toBe("99999994900000.01");
  expect(sumAmounts(["0.10", "0.20"])).toBe("0.30");
  expect(sumAmounts([])).toBe("0.00");
});

test("количество проверяется на остаток, минимум, шаг и продажу", () => {
  const offer = {
    unit: "kg",
    stock: "10.0",
    minOrder: "2.0",
    isOnSale: true,
    isOwn: false,
  } as const;

  expect(quantityProblem("2", offer)).toBeUndefined();
  expect(quantityProblem("10", offer)).toBeUndefined();
  expect(quantityProblem("10.5", offer)).toMatch("Осталось только");
  expect(quantityProblem("1.5", offer)).toMatch("Можно заказать от");
  expect(quantityProblem("2.3", offer)).toMatch("шагом");
  expect(quantityProblem("2", { ...offer, stock: "1.0" })).toBe(
    "Нет в наличии",
  );
  expect(quantityProblem("2", { ...offer, isOwn: true })).toBe("Это ваш товар");
  expect(quantityProblem("2", { ...offer, isOnSale: false })).toBe(
    "Товар снят с продажи",
  );
});
