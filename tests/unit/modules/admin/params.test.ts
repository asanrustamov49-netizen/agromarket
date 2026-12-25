import { expect, test } from "vitest";
import {
  PAGE_SIZE,
  pickFilter,
  readParams,
  toPage,
} from "@/modules/admin/params";
import { fullRows } from "@/modules/products/featured";

test("непонятный адрес ведёт себя как пустой", () => {
  const empty = { q: "", show: "", page: 1 };
  expect(readParams({})).toEqual(empty);
  expect(readParams({ q: ["a", "b"], page: "-3", show: ["x"] })).toEqual(empty);
  expect(readParams({ q: " Мёд ", page: "2", show: "shops" })).toEqual({
    q: "Мёд",
    show: "shops",
    page: 2,
  });
});

test("чужое имя фильтра и служебные символы не доходят до базы", () => {
  const filters = { shops: "sellers.id IS NOT NULL" };
  expect(pickFilter(filters, "shops")).toBe(filters.shops);
  expect(pickFilter(filters, "нет")).toBe("true");
  expect(pickFilter(filters, "constructor")).toBe("true");
  expect(readParams({ q: "Мёд\0" }).q).toBe("Мёд");
});

test("лишняя строка означает следующую страницу", () => {
  const rows = Array.from({ length: PAGE_SIZE + 1 }, (_, index) => index);
  expect(toPage(rows)).toEqual({ rows: rows.slice(0, -1), hasNext: true });
  expect(toPage(rows.slice(1)).hasNext).toBe(false);
});

test("«Популярное» показывает только полные ряды", () => {
  expect([0, 3, 4, 7, 8, 9].map(fullRows)).toEqual([0, 0, 4, 4, 8, 8]);
});
