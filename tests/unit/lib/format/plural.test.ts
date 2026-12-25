import { expect, test } from "vitest";
import { formatCount } from "@/lib/format/plural";

test.each([
  [1, "1\u00a0товар"],
  [3, "3\u00a0товара"],
  [11, "11\u00a0товаров"],
  [21, "21\u00a0товар"],
])("%i: %s", (count, text) => {
  expect(formatCount(count, ["товар", "товара", "товаров"])).toBe(text);
});
