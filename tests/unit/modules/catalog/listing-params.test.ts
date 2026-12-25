import { expect, test } from "vitest";
import { catalogHref, parseListing } from "@/modules/catalog/listing-params";

test("непонятные значения из адреса заменяются обычными", () => {
  expect(
    parseListing({
      sort: "price; DROP",
      pages: "-3",
      price: "toString",
      stock: "да",
      search: ["а", "б"],
    }),
  ).toEqual({
    search: "",
    category: "",
    region: "",
    price: "",
    inStock: false,
    sort: "new",
    pages: 1,
  });
  expect(parseListing({ sort: "toString", pages: "999" })).toMatchObject({
    sort: "new",
    pages: 20,
  });
});

test("служебные символы убираются: база не принимает нулевой байт", () => {
  expect(parseListing({ search: "мё\0д\n" }).search).toBe("мёд");
  expect(parseListing({ category: "\0" }).category).toBe("");
});

test("адрес хранит только выбранное и читается обратно", () => {
  expect(catalogHref(parseListing({}))).toBe("/catalog");

  const params = parseListing({
    search: "мёд",
    region: "KG-Y",
    price: "middle",
    stock: "1",
    sort: "cheap",
  });
  const query = new URL(catalogHref(params), "http://site.test").searchParams;
  expect(parseListing(Object.fromEntries(query))).toEqual(params);
});
