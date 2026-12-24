import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { findProduct, listProducts } from "@/modules/catalog/server/listing";
import {
  submitOffer,
  submitProduct,
  togglePaused,
} from "@/modules/products/actions";
import { listOwnProducts } from "@/modules/products/server/products";
import { findShop, saveShop } from "@/modules/sellers/server/shop";

const mocks = vi.hoisted(() => ({ userId: "", photos: new Set<string>() }));
vi.mock("@/modules/auth/server/current-user", () => ({
  requireUser: async () => ({ id: mocks.userId }),
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));
vi.mock("@/lib/storage", () => ({
  canStorePhotos: true,
  putPhoto: async (key: string) => void mocks.photos.add(key),
  deletePhoto: async (key: string) => void mocks.photos.delete(key),
}));

const domain = `${randomUUID()}.test`;
const sellers: { userId: string; shopId: string }[] = [];

function toForm(changes: Record<string, string> = {}): FormData {
  const form = new FormData();
  const values = {
    name: "Помидоры",
    categorySlug: "vegetables",
    unit: "kg",
    price: "120",
    stock: "300",
    ...changes,
  };
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  form.set("photo", new File([new Uint8Array([0xff, 0xd8, 0xff])], "a.jpg"));
  return form;
}

/** Успешная публикация заканчивается переходом на страницу товара. */
const publish = (changes?: Record<string, string>) =>
  expect(submitProduct({}, toForm(changes))).rejects.toThrow("NEXT_REDIRECT");

const removeProducts = () =>
  getPool().query("DELETE FROM products WHERE seller_id = ANY($1)", [
    sellers.map(({ shopId }) => shopId),
  ]);

beforeAll(async () => {
  for (const name of ["Сад Айгуль", "Поле Азамата"]) {
    const { rows } = await getPool().query<{ id: string }>(
      "INSERT INTO users (name, email) VALUES ('Тест', $1) RETURNING id",
      [`${randomUUID()}@${domain}`],
    );
    await saveShop(rows[0].id, { name, regionCode: "KG-Y" });
    const shop = await findShop(rows[0].id);
    sellers.push({ userId: rows[0].id, shopId: shop!.id });
  }
});

beforeEach(async () => {
  await removeProducts();
  mocks.photos.clear();
  mocks.userId = sellers[0].userId;
});

afterAll(async () => {
  await removeProducts();
  const userIds = sellers.map(({ userId }) => userId);
  await getPool().query("DELETE FROM sellers WHERE user_id = ANY($1)", [userIds]);
  await getPool().query("DELETE FROM users WHERE id = ANY($1)", [userIds]);
  await getPool().end();
});

test("товар сразу появляется в каталоге магазина из сессии", async () => {
  await publish({ seller_id: sellers[1].shopId, sellerId: sellers[1].shopId });

  const [own] = await listOwnProducts(sellers[0].shopId);
  expect(await listOwnProducts(sellers[1].shopId)).toEqual([]);
  expect(await findProduct(own.id)).toMatchObject({
    name: "Помидоры",
    price: "120.00",
    stock: "300.0",
    shop: "Сад Айгуль",
    region: "Иссык-Кульская область",
    isAvailable: true,
  });
});

test("не прошедший проверку товар не публикуется", async () => {
  const cases: [Record<string, string>, string][] = [
    [{ name: "Говядина", categorySlug: "other" }, "name"],
    [{ categorySlug: "meat" }, "categorySlug"],
    [{ categorySlug: "unknown" }, "categorySlug"],
    [{ price: "12000" }, "priceConfirmed"],
  ];
  for (const [changes, field] of cases) {
    expect(await submitProduct({}, toForm(changes))).toHaveProperty(
      `errors.${field}`,
    );
  }
  expect(await listOwnProducts(sellers[0].shopId)).toEqual([]);
  expect(mocks.photos.size).toBe(0);

  await publish({ price: "12000", priceConfirmed: "on" });
});

test("одинаковый товар в магазине один даже при двойном нажатии", async () => {
  const results = await Promise.allSettled([
    submitProduct({}, toForm()),
    submitProduct({}, toForm({ name: "помидоры" })),
  ]);

  expect(results.map(({ status }) => status).sort()).toEqual([
    "fulfilled",
    "rejected",
  ]);
  expect(await listOwnProducts(sellers[0].shopId)).toHaveLength(1);
  expect(mocks.photos.size).toBe(1);
});

test("чужой товар нельзя изменить или снять с продажи", async () => {
  await publish();
  const [product] = await listOwnProducts(sellers[0].shopId);

  mocks.userId = sellers[1].userId;
  const offer = toForm({ price: "1", stock: "1" });
  expect(await submitOffer(product.id, {}, offer)).toHaveProperty("errors");
  await togglePaused(product.id, true);

  expect(await listOwnProducts(sellers[0].shopId)).toEqual([product]);
});

test("цена и остаток меняются сразу, снятый товар пропадает из каталога", async () => {
  const name = `Яблоки ${randomUUID().slice(0, 8)}`;
  await publish({ name, categorySlug: "fruits" });
  const [{ id }] = await listOwnProducts(sellers[0].shopId);
  const search = { search: name.toUpperCase(), limit: 5 };

  const soldOut = toForm({ price: "95,50", stock: "0" });
  expect(await submitOffer(id, {}, soldOut)).toEqual({ saved: true });
  expect(await listProducts(search)).toMatchObject([
    { id, price: "95.50", isAvailable: false },
  ]);
  expect(await listProducts({ ...search, category: "grains" })).toEqual([]);

  await togglePaused(id, true);
  expect(await listProducts(search)).toEqual([]);
  expect(await findProduct(id)).toBeUndefined();
});

test("поиск не различает «е» и «ё»", async () => {
  const mark = randomUUID().slice(0, 8);
  await publish({ name: `Мёд ${mark}`, categorySlug: "honey" });

  expect(await listProducts({ search: `МЕД ${mark}`, limit: 5 })).toHaveLength(1);
});
