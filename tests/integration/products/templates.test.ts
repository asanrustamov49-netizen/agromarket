import { afterAll, expect, test } from "vitest";
import { getPool } from "@/lib/db";
import { listOpenCategories } from "@/modules/categories/server/categories";
import { listTemplates } from "@/modules/products/server/templates";

afterAll(() => getPool().end());

test("регулируемые категории закрыты", async () => {
  const slugs = (await listOpenCategories()).map(({ slug }) => slug);

  expect(slugs).toEqual([
    "vegetables",
    "fruits",
    "grains",
    "nuts",
    "honey",
    "other",
  ]);
});

test("шаблон заполняет категорию и единицу, закрытых категорий в списке нет", async () => {
  const templates = await listTemplates();
  const open = new Set((await listOpenCategories()).map(({ slug }) => slug));

  expect(templates).toContainEqual({
    name: "Помидоры",
    categorySlug: "vegetables",
    unit: "kg",
  });
  expect(templates.every(({ categorySlug }) => open.has(categorySlug))).toBe(
    true,
  );
});
