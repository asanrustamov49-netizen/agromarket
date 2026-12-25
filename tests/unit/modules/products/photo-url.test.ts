import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { photoUrl } from "@/modules/products/photo-url";

test("фото продавца берётся с сайта", () => {
  const key = "0b099f13-d8cf-4049-94de-11ddc10bfe41.jpg";
  expect(photoUrl(key)).toBe(`/photos/${key}`);
});

test("у каждого демо-товара фото берётся с Unsplash", () => {
  const seed = readFileSync("db/seeds/demo.sql", "utf8");
  const keys = seed.match(/\d+-[0-9a-f]{12}(?=')/g) ?? [];

  expect(keys).toHaveLength(24);
  for (const key of keys) {
    expect(photoUrl(key)).toContain(
      `https://images.unsplash.com/photo-${key}?`,
    );
  }
});
