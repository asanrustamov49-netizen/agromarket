import { describe, expect, test } from "vitest";
import { closedGoodsError } from "@/modules/products/closed-goods";
import { offerSchema, productSchema } from "@/modules/products/schemas";
import { formatAmount } from "@/modules/products/units";

const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "a.jpg");
const product = {
  name: "Помидоры",
  categorySlug: "vegetables",
  unit: "kg",
  price: "120",
  stock: "300",
  photo: jpeg,
};

const fieldsWithErrors = async (changes: object) => {
  const result = await productSchema.safeParseAsync({ ...product, ...changes });
  return result.error?.issues.map(({ path }) => path[0]) ?? [];
};

describe("проверка товара", () => {
  test("правильный товар проходит, запятая и пробелы понимаются", async () => {
    const result = await productSchema.parseAsync({
      ...product,
      price: "1 200,50",
      stock: "12,5",
    });
    expect(result).toMatchObject({ price: "1200.50", stock: "12.5" });
  });

  test.each([
    [{ photo: undefined }, "photo"],
    [{ photo: new File(["<svg/>"], "a.jpg") }, "photo"],
    [{ price: "0" }, "price"],
    [{ price: "-5" }, "price"],
    [{ price: "дорого" }, "price"],
    [{ stock: "0" }, "stock"],
    [{ stock: "0,3" }, "stock"],
    [{ stock: "2,5", unit: "pcs" }, "stock"],
    [{ unit: "bag" }, "unit"],
    [{ name: "Говядина" }, "name"],
  ])("%o отклоняется", async (changes, field) => {
    expect(await fieldsWithErrors(changes)).toEqual([field]);
  });

  test("у готового товара остаток может стать нулём", () => {
    expect(
      offerSchema("pcs").safeParse({ price: "5", stock: "0" }).success,
    ).toBe(true);
  });
});

test.each([
  "Баранина",
  "Свежее молоко",
  "Сыр домашний",
  "Яйца",
  "Рассада перца",
  "Вино домашнее",
])("%s добавить нельзя", (name) =>
  expect(closedGoodsError(name)).toBeDefined(),
);

test.each([
  "Виноград",
  "Баклажаны",
  "Сырые орехи",
  "Семечки подсолнечника",
  "Мёд горный",
  "Винный виноград",
  "Помидоры мясистые",
  "Молочная кукуруза",
  "Пивоваренный ячмень",
  "Лекарственные травы",
])("%s добавить можно", (name) =>
  expect(closedGoodsError(name)).toBeUndefined(),
);

test("количество показывается с единицей", () => {
  expect(formatAmount("12.5", "kg")).toBe("12,5\u00a0кг");
  expect(formatAmount("300.0", "pcs")).toBe("300\u00a0шт");
});
