import { expect, test } from "vitest";
import { formatPhone, normalizePhone } from "@/modules/users/phone";

test.each(["0555 123 456", "555123456", "996555123456", "+996 (555) 12-34-56"])(
  "номер %s приводится к E.164",
  (input) => {
    expect(normalizePhone(input)).toBe("+996555123456");
  },
);

test("номер другой страны принимается только с кодом", () => {
  expect(normalizePhone("+7 701 123 45 67")).toBe("+77011234567");
  expect(normalizePhone("8 701 123 45 67")).toBeNull();
});

test.each(["", "12345", "+996 555", "телефон", "+0555123456"])(
  "неверный номер «%s» отклоняется",
  (input) => {
    expect(normalizePhone(input)).toBeNull();
  },
);

test("номер показывается с пробелами", () => {
  expect(formatPhone("+996555123456")).toBe("+996 555 123 456");
});
