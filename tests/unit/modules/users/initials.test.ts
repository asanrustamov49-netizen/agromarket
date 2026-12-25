import { expect, test } from "vitest";
import { initials } from "@/modules/users/initials";

test.each([
  ["Айгуль Асанова", "АА"],
  ["  марат ", "М"],
  ["Анна Мария Иванова", "АМ"],
  ["", ""],
])("инициалы «%s»", (name, expected) => {
  expect(initials(name)).toBe(expected);
});
