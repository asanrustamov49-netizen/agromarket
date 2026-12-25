import { expect, test } from "vitest";
import { placeCard } from "@/components/layout/guide/place-card";

const card = { width: 340, height: 200 };
const laptop = { width: 1280, height: 800 };
const phone = { width: 375, height: 760 };

test.each([
  ["справа", { left: 20, top: 100, width: 300, height: 400 }, laptop, 336, 100],
  ["слева", { left: 1200, top: 8, width: 44, height: 44 }, laptop, 844, 12],
  ["снизу", { left: 16, top: 60, width: 343, height: 44 }, phone, 16, 120],
  ["сверху", { left: 0, top: 690, width: 375, height: 60 }, phone, 12, 474],
])("карточка встаёт %s", (_, target, view, left, top) => {
  expect(placeCard(target, card, view)).toEqual({ left, top });
});

test("рядом с местом на весь экран карточка остаётся в пределах экрана", () => {
  const { left, top } = placeCard(
    { left: 4, top: 4, width: 367, height: 752 },
    card,
    phone,
  );
  expect(left + card.width).toBeLessThanOrEqual(phone.width - 12);
  expect(top + card.height).toBeLessThanOrEqual(phone.height - 12);
});
