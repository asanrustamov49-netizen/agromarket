import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import {
  findProduct,
  findSeller,
  listProducts,
} from "@/modules/catalog/server/listing";
import {
  summarizeCategories,
  summarizeRegions,
  summarizeShops,
} from "@/modules/catalog/server/summary";
import { listPublicPages } from "@/modules/catalog/server/sitemap";
import { suggest } from "@/modules/catalog/server/suggest";
import { toggleFavorite } from "@/modules/favorites/actions";
import {
  isFavorite,
  countFavorites,
  listFavorites,
} from "@/modules/favorites/server/favorites";
import {
  submitDetails,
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
    seenStock: "300",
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
  for (const [name, regionCode] of [
    ["Сад Айгуль", "KG-Y"],
    ["Поле Азамата", "KG-O"],
  ]) {
    const { rows } = await getPool().query<{ id: string }>(
      "INSERT INTO users (name, email) VALUES ('Тест', $1) RETURNING id",
      [`${randomUUID()}@${domain}`],
    );
    await saveShop(rows[0].id, { name, regionCode, pickupPlace: "Бостери, 5" });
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
  await getPool().query("DELETE FROM sellers WHERE user_id = ANY($1)", [
    userIds,
  ]);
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
  expect(
    await submitDetails(
      product.id,
      {},
      toForm({ name: "Взлом", minOrder: "" }),
    ),
  ).toHaveProperty("errors.name");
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

  expect(await listProducts({ search: `МЕД ${mark}`, limit: 5 })).toHaveLength(
    1,
  );
});

test("поиск понимает формы слов, описание и категорию", async () => {
  const mark = randomUUID().slice(0, 8);
  await publish({
    name: "Яблоки",
    description: `Сладкие ${mark}`,
    categorySlug: "fruits",
  });
  await publish({
    name: `Груши ${mark}`,
    description: "Лучше яблок",
    categorySlug: "fruits",
  });
  const find = async (search: string) =>
    (await listProducts({ search, sellerId: sellers[0].shopId, limit: 5 })).map(
      ({ name }) => name.split(" ")[0],
    );

  expect(await find(`сладкое ${mark}`)).toEqual(["Яблоки"]);
  expect(await find("фрукт")).toHaveLength(2);
  // Совпадение в названии важнее, даже если другой товар новее.
  expect(await find("яблок")).toEqual(["Яблоки", "Груши"]);
  expect(await find("100% ' & |")).toEqual([]);
});

test("фильтры по цене и наличию", async () => {
  await publish({ name: "Лук", price: "50" });
  await publish({ name: "Перец", price: "151" });
  await getPool().query(
    "UPDATE products SET stock = 0 WHERE name = 'Перец' AND seller_id = $1",
    [sellers[0].shopId],
  );
  const find = async (filter: object) =>
    (
      await listProducts({ sellerId: sellers[0].shopId, limit: 5, ...filter })
    ).map(({ name }) => name);

  expect(await find({ price: "middle" })).toEqual(["Лук"]);
  expect(await find({ price: "high" })).toEqual(["Перец"]);
  expect(await find({ inStock: true })).toEqual(["Лук"]);
});

test("правка меняет название, фото, описание и минимальный заказ", async () => {
  await publish();
  const [before] = await listOwnProducts(sellers[0].shopId);

  await expect(
    submitDetails(
      before.id,
      {},
      toForm({
        name: "Помидоры розовые",
        description: "Сладкие",
        minOrder: "5",
      }),
    ),
  ).rejects.toThrow("NEXT_REDIRECT");

  const [after] = await listOwnProducts(sellers[0].shopId);
  expect(after).toMatchObject({
    name: "Помидоры розовые",
    description: "Сладкие",
    minOrder: "5.0",
    price: before.price,
  });
  expect([...mocks.photos]).toEqual([after.photoKey]);
  expect(after.photoKey).not.toBe(before.photoKey);

  await submitOffer(before.id, {}, toForm({ stock: "3" }));
  expect(await findProduct(before.id)).toMatchObject({ isAvailable: false });
});

test("правка без нового фото оставляет прежнее, пустой минимум снимается", async () => {
  await publish();
  const [{ id, photoKey }] = await listOwnProducts(sellers[0].shopId);
  const form = toForm({ minOrder: "" });
  form.set("photo", new File([], ""));

  await expect(submitDetails(id, {}, form)).rejects.toThrow("NEXT_REDIRECT");
  expect(await listOwnProducts(sellers[0].shopId)).toMatchObject([
    { photoKey, minOrder: null, description: null },
  ]);
  expect([...mocks.photos]).toEqual([photoKey]);
});

test("правка не обходит проверки и не оставляет лишних фото", async () => {
  await publish();
  await publish({ name: "Огурцы" });
  const own = await listOwnProducts(sellers[0].shopId);
  const { id } = own.find(({ name }) => name === "Огурцы")!;

  const cases: [Record<string, string>, string][] = [
    [{ name: "помидоры", minOrder: "" }, "name"],
    [{ name: "Говядина", minOrder: "" }, "name"],
    [{ name: "Огурцы", minOrder: "0,3" }, "minOrder"],
    [{ name: "Огурцы", minOrder: "0" }, "minOrder"],
  ];
  for (const [changes, field] of cases) {
    expect(await submitDetails(id, {}, toForm(changes))).toHaveProperty(
      `errors.${field}`,
    );
  }
  expect(await listOwnProducts(sellers[0].shopId)).toEqual(own);
  expect(mocks.photos.size).toBe(2);
});

test("магазин показывает только свои опубликованные товары без телефона", async () => {
  await publish();
  await publish({ name: "Огурцы" });
  const [{ id }] = await listOwnProducts(sellers[0].shopId);
  await togglePaused(id, true);
  mocks.userId = sellers[1].userId;
  await publish({ name: "Лук" });

  const { shopId } = sellers[0];
  expect(
    (await listProducts({ sellerId: shopId, limit: 5 })).map(
      ({ name }) => name,
    ),
  ).toEqual(["Помидоры"]);
  expect(await findSeller(shopId)).toEqual({
    name: "Сад Айгуль",
    region: "Иссык-Кульская область",
  });
  expect(await findSeller(randomUUID())).toBeUndefined();
});

test("область, поиск и сортировка по цене работают вместе", async () => {
  const mark = randomUUID().slice(0, 8);
  await publish({ name: `Лук ${mark}`, price: "90" });
  await publish({ name: `Тыква ${mark}`, price: "20", unit: "pcs" });
  await publish({ name: `Морковь ${mark}`, price: "100" });
  mocks.userId = sellers[1].userId;
  await publish({ name: `Рис ${mark}`, price: "110", categorySlug: "grains" });

  const names = async (filter: object) =>
    (await listProducts({ search: mark, limit: 9, ...filter })).map(
      ({ name }) => name.split(" ")[0],
    );

  expect(await names({ region: "KG-O" })).toEqual(["Рис"]);
  expect(await names({ region: "KG-O", category: "vegetables" })).toEqual([]);
  expect(await names({ sort: "cheap" })).toEqual([
    "Лук",
    "Морковь",
    "Рис",
    "Тыква",
  ]);
  expect(await names({ region: "KG-Y", sort: "expensive" })).toEqual([
    "Морковь",
    "Лук",
    "Тыква",
  ]);
});

test("поиск подсказывает категории с числом товаров и сами товары", async () => {
  const mark = randomUUID().slice(0, 8);
  await publish({ name: `Лук ${mark}` });
  await publish({ name: `Тыква ${mark}` });
  await publish({ name: `Рис ${mark}`, categorySlug: "grains" });

  const { categories, products } = await suggest(mark);
  expect(categories).toMatchObject([
    { slug: "vegetables", count: 2 },
    { slug: "grains", count: 1 },
  ]);
  expect(products).toHaveLength(3);
  expect(products[0]).toMatchObject({ price: "120.00", unit: "кг" });

  expect(await suggest(randomUUID())).toEqual({ categories: [], products: [] });
  expect((await suggest("")).categories.length).toBeGreaterThan(2);
});

test("числа на главной считают только то, что можно купить", async () => {
  // Файлы тестов идут рядом в одной базе: орехи и Ошскую область берёт только этот.
  mocks.userId = sellers[1].userId;
  const categorySlug = "nuts";
  const count = async () => ({
    category: (await summarizeCategories()).find(
      ({ slug }) => slug === categorySlug,
    )!,
    region: (await summarizeRegions()).find(({ code }) => code === "KG-O"),
  });
  const before = await count();

  await publish({ name: "Миндаль", price: "0.02", categorySlug });
  await publish({ name: "Фундук", price: "0.01", unit: "pcs", categorySlug });
  await publish({ name: "Арахис", categorySlug });
  const [last] = await listOwnProducts(sellers[1].shopId);
  await togglePaused(last.id, true);

  const after = await count();
  expect(after.category.count).toBe(before.category.count + 2);
  expect(after.region?.count).toBe((before.region?.count ?? 0) + 2);
  expect(after.category).toMatchObject({ price: "0.02", unit: "kg" });

  const shop = (await summarizeShops(1000)).find(
    ({ id }) => id === sellers[1].shopId,
  );
  expect(shop).toMatchObject({ name: "Поле Азамата", count: 2 });
  expect(shop?.photos).toHaveLength(2);

  const paths = (await listPublicPages()).map(({ path }) => path);
  const own = await listOwnProducts(sellers[1].shopId);
  expect(paths).toContain(`/sellers/${sellers[1].shopId}`);
  expect(own.map(({ id }) => paths.includes(`/product/${id}`))).toEqual(
    own.map(({ id }) => id !== last.id),
  );
});

test("избранное личное и прячет снятые с продажи товары", async () => {
  await publish({ name: "Лук" });
  await publish({ name: "Перец" });
  const own = await listOwnProducts(sellers[0].shopId);
  const idOf = (name: string) => own.find((item) => item.name === name)!.id;
  const buyer = sellers[1].userId;
  const names = async (userId: string) =>
    (await listFavorites(userId)).map(({ name }) => name);

  mocks.userId = buyer;
  await toggleFavorite(idOf("Перец"), true);
  await toggleFavorite(idOf("Лук"), true);
  await toggleFavorite(idOf("Лук"), true);
  expect(await names(buyer)).toEqual(["Лук", "Перец"]);
  expect(await countFavorites(buyer)).toBe(2);
  expect(await names(sellers[0].userId)).toEqual([]);

  await toggleFavorite(idOf("Перец"), false);
  expect(await isFavorite(buyer, idOf("Перец"))).toBe(false);

  mocks.userId = sellers[0].userId;
  await togglePaused(idOf("Лук"), true);
  expect(await names(buyer)).toEqual([]);
  expect(await countFavorites(buyer)).toBe(0);
});
