import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { submitCartItem } from "@/modules/cart/actions";
import { buyable, seenLine } from "@/modules/cart/cart";
import { listCart } from "@/modules/cart/server/cart";
import {
  advanceOrder,
  cancelOrder,
  rejectOrder,
  submitOrder,
} from "@/modules/orders/actions";
import {
  countNewNotifications,
  listNotifications,
  markSeen,
} from "@/modules/notifications/server/notifications";
import {
  countActiveOrders,
  countNewOrders,
  findOrder,
  listOrders,
  listSellerOrders,
} from "@/modules/orders/server/orders";
import { getOrderStats } from "@/modules/orders/server/stats";
import { placeOrder } from "@/modules/orders/server/place-order";
import { submitOffer } from "@/modules/products/actions";
import { findShop, saveShop } from "@/modules/sellers/server/shop";

const mocks = vi.hoisted(() => ({ user: { id: "", name: "Тест" } }));
vi.mock("@/modules/auth/server/current-user", () => ({
  requireUser: async () => mocks.user,
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const db = (text: string, values: unknown[]) => getPool().query(text, values);
const domain = `${randomUUID()}.test`;
let sellers: string[] = [];
let buyers: string[] = [];
/** По товару у каждого продавца: 120 сом/кг и 50 сом/шт, остаток 10. */
let products: string[] = [];

async function createUser(): Promise<string> {
  const { rows } = await db(
    "INSERT INTO users (name, email, phone) VALUES ('Тест', $1, '+996555123456') RETURNING id",
    [`${randomUUID()}@${domain}`],
  );
  return rows[0].id;
}

function toForm(values: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
}

function put(buyer: string, product: string, quantity: string) {
  mocks.user = { id: buyer, name: "Тест" };
  return submitCartItem(product, {}, toForm({ quantity }));
}

const checkout = (key = randomUUID()) => ({
  key,
  name: "Тест",
  phone: "+996555123456",
});

const seenBy = async (buyer: string) =>
  buyable(await listCart(buyer)).map(seenLine);

const stockOf = async (id: string) =>
  (await db("SELECT stock FROM products WHERE id = $1", [id])).rows[0].stock;

async function removeOrders() {
  await db("DELETE FROM orders WHERE customer_id = ANY($1)", [
    [...buyers, ...sellers],
  ]);
  await db(
    "DELETE FROM products USING sellers WHERE sellers.id = seller_id AND user_id = ANY($1)",
    [sellers],
  );
}

beforeAll(async () => {
  sellers = await Promise.all([createUser(), createUser()]);
  buyers = await Promise.all([createUser(), createUser()]);
  for (const [index, id] of sellers.entries()) {
    await saveShop(id, {
      name: `Магазин ${index + 1}`,
      regionCode: "KG-Y",
      pickupPlace: "Бостери, 5",
    });
  }
});

beforeEach(async () => {
  await removeOrders();
  products = [];
  for (const [index, unit] of ["kg", "pcs"].entries()) {
    const { rows } = await db(
      `INSERT INTO products (seller_id, category_slug, name, photo_key, unit, price, stock)
       SELECT id, 'vegetables', $2, 'a.jpg', $3, $4, 10 FROM sellers WHERE user_id = $1
       RETURNING id`,
      [sellers[index], `Товар ${index + 1}`, unit, index ? 50 : 120],
    );
    products.push(rows[0].id);
  }
});

afterAll(async () => {
  await removeOrders();
  await db("DELETE FROM sellers WHERE user_id = ANY($1)", [sellers]);
  await db("DELETE FROM users WHERE email LIKE $1", [`%@${domain}`]);
  await getPool().end();
});

test("один заказ делится по продавцам, списывает остаток и очищает корзину", async () => {
  await put(buyers[0], products[0], "2,5");
  await put(buyers[0], products[1], "3");
  const form = toForm({ key: randomUUID(), total: "1", price: "1" });
  for (const line of await seenBy(buyers[0])) form.append("seen", line);

  await expect(submitOrder({}, form)).rejects.toThrow("NEXT_REDIRECT");

  const [order] = await listOrders(buyers[0]);
  expect(order.total).toBe("450.00");
  expect(order.parts).toMatchObject([
    {
      shop: "Магазин 1",
      total: "300.00",
      status: "pending_confirmation",
      pickupPlace: "Бостери, 5",
      items: [{ price: "120.00", quantity: "2.5", amount: "300.00" }],
    },
    { shop: "Магазин 2", total: "150.00", items: [{ name: "Товар 2" }] },
  ]);
  expect(await stockOf(products[0])).toBe("7.5");
  expect(await stockOf(products[1])).toBe("7.0");
  expect(await listCart(buyers[0])).toEqual([]);

  // Чужой заказ не виден, а новая цена не меняет уже сделанный.
  expect(await findOrder(buyers[1], order.id)).toBeUndefined();
  await db("UPDATE products SET price = 999, name = 'Новое' WHERE id = $1", [
    products[0],
  ]);
  expect(await findOrder(buyers[0], order.id)).toEqual(order);
});

test("последний товар достаётся только одному из двух покупателей", async () => {
  await Promise.all(
    buyers.map((buyer) =>
      db(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, 10)",
        [buyer, products[0]],
      ),
    ),
  );
  const seen = await Promise.all(buyers.map(seenBy));
  const results = await Promise.all(
    buyers.map((buyer, index) => placeOrder(buyer, checkout(), seen[index])),
  );

  expect(results.filter((result) => "id" in result)).toHaveLength(1);
  expect(results).toContainEqual({ changed: ["Товар 1"] });
  expect(await stockOf(products[0])).toBe("0.0");
});

test("двойное нажатие создаёт один заказ", async () => {
  await put(buyers[0], products[0], "2");
  const seen = await seenBy(buyers[0]);
  const same = checkout();
  const [first, second] = await Promise.all([
    placeOrder(buyers[0], same, seen),
    placeOrder(buyers[0], same, seen),
  ]);

  expect(first).toHaveProperty("id");
  expect(second).toEqual(first);
  expect(await listOrders(buyers[0])).toHaveLength(1);
  expect(await stockOf(products[0])).toBe("8.0");
});

test("изменённая цена, снятый товар и подмена останавливают весь заказ", async () => {
  await put(buyers[0], products[0], "2");
  await put(buyers[0], products[1], "2");
  const seen = await seenBy(buyers[0]);

  await db("UPDATE products SET price = 130 WHERE id = $1", [products[0]]);
  expect(await placeOrder(buyers[0], checkout(), seen)).toEqual({
    changed: ["Товар 1"],
  });
  await db("UPDATE products SET status = 'paused' WHERE id = $1", [
    products[1],
  ]);
  expect(await placeOrder(buyers[0], checkout(), seen)).toEqual({
    changed: ["Товар 1", "Товар 2"],
  });
  expect(await placeOrder(buyers[0], checkout(), [])).toHaveProperty("changed");
  expect(await listOrders(buyers[0])).toEqual([]);
  expect(await stockOf(products[0])).toBe("10.0");

  // После согласия с новой ценой снятый товар остаётся в корзине.
  const agreed = await placeOrder(
    buyers[0],
    checkout(),
    await seenBy(buyers[0]),
  );
  expect(agreed).toHaveProperty("id");
  expect(await listOrders(buyers[0])).toMatchObject([{ total: "260.00" }]);
  expect(await listCart(buyers[0])).toMatchObject([
    { name: "Товар 2", problem: "Товар снят с продажи" },
  ]);
});

test("ошибка базы посреди заказа отменяет его целиком", async () => {
  await put(buyers[0], products[0], "2");
  const seen = await seenBy(buyers[0]);
  const broken = { ...checkout(), phone: null as unknown as string };

  await expect(placeOrder(buyers[0], broken, seen)).rejects.toThrow();
  expect(await stockOf(products[0])).toBe("10.0");
  expect(await listCart(buyers[0])).toHaveLength(1);
});

test("в корзину нельзя положить свой товар и лишнее количество", async () => {
  expect(await put(sellers[0], products[0], "1")).toHaveProperty(
    "errors.quantity",
  );
  for (const quantity of ["10,5", "0", "0,3", "много"]) {
    expect(await put(buyers[0], products[0], quantity)).toHaveProperty(
      "errors.quantity",
    );
  }
  expect(await listCart(buyers[0])).toEqual([]);
});

test("продавец не затирает остаток, который уменьшил заказ", async () => {
  await put(buyers[0], products[0], "4");
  await placeOrder(buyers[0], checkout(), await seenBy(buyers[0]));

  mocks.user = { id: sellers[0], name: "Тест" };
  const stale = toForm({ price: "120", stock: "10", seenStock: "10.0" });
  expect(await submitOffer(products[0], {}, stale)).toHaveProperty(
    "errors.stock",
  );
  expect(await stockOf(products[0])).toBe("6.0");
});

/** Заказ на 4 единицы у каждого из двух продавцов. */
async function orderFromBoth() {
  await put(buyers[0], products[0], "4");
  await put(buyers[0], products[1], "4");
  await placeOrder(buyers[0], checkout(), await seenBy(buyers[0]));
  const [order] = await listOrders(buyers[0]);
  return order.parts.map(({ id }) => id);
}

const actAs = (id: string) => void (mocks.user = { id, name: "Тест" });
const statusesNow = async () =>
  (await listOrders(buyers[0]))[0].parts.map(({ status }) => status);

test("продавец ведёт только свою часть и только по порядку", async () => {
  const [own, foreign] = await orderFromBoth();
  const shop = await findShop(sellers[0]);
  expect(await countNewOrders(sellers[0])).toBe(1);
  expect(await listSellerOrders(shop!.id, false)).toMatchObject([
    { id: own, total: "480.00", items: [{ name: "Товар 1" }] },
  ]);

  actAs(sellers[0]);
  expect(await advanceOrder(foreign, "accept")).toHaveProperty("errors.order");
  expect(await advanceOrder(own, "complete")).toHaveProperty("errors.order");
  await expect(advanceOrder(own, "cancel")).rejects.toThrow();
  actAs(buyers[0]);
  expect(await advanceOrder(own, "accept")).toHaveProperty("errors.order");

  actAs(sellers[0]);
  for (const step of ["accept", "prepare", "ready", "complete"]) {
    expect(await advanceOrder(own, step)).toEqual({ saved: true });
  }
  expect(await statusesNow()).toEqual(["completed", "pending_confirmation"]);
  expect(await countNewOrders(sellers[0])).toBe(0);
  expect(await stockOf(products[0])).toBe("6.0");
  const { rows } = await db(
    "SELECT to_status FROM seller_order_events WHERE seller_order_id = $1 ORDER BY id",
    [own],
  );
  expect(rows.map((row) => row.to_status)).toEqual([
    "accepted",
    "preparing",
    "ready_for_pickup",
    "completed",
  ]);
});

test("отказ требует причину и возвращает остаток один раз", async () => {
  const [own] = await orderFromBoth();
  actAs(sellers[0]);
  expect(await rejectOrder(own, "")).toHaveProperty("errors.reason");

  const results = await Promise.all([
    rejectOrder(own, "sold-out"),
    rejectOrder(own, "sold-out"),
    advanceOrder(own, "accept"),
  ]);
  expect(results.filter(({ saved }) => saved)).toHaveLength(1);
  const [status] = await statusesNow();
  expect(await stockOf(products[0])).toBe(
    status === "rejected" ? "10.0" : "6.0",
  );
});

test("покупатель отменяет только свой ещё не принятый заказ", async () => {
  const [first, second] = await orderFromBoth();
  actAs(buyers[1]);
  expect(await cancelOrder(first)).toHaveProperty("errors.order");

  actAs(sellers[1]);
  await advanceOrder(second, "accept");
  actAs(buyers[0]);
  expect(await cancelOrder(first)).toEqual({ saved: true });
  expect(await cancelOrder(first)).toHaveProperty("errors.order");
  expect(await cancelOrder(second)).toHaveProperty("errors.order");

  expect(await statusesNow()).toEqual(["cancelled", "accepted"]);
  expect(await stockOf(products[0])).toBe("10.0");
  expect(await stockOf(products[1])).toBe("6.0");
  // Вторая часть того же заказа ещё ждёт ответа, поэтому заказ остаётся в работе.
  expect(await countActiveOrders(buyers[0])).toBe(1);
  expect(await countActiveOrders(buyers[1])).toBe(0);
});

test("уведомления получает только тот, кого касается действие", async () => {
  const [first] = await orderFromBoth();
  const inbox = async (id: string) =>
    (await listNotifications(id)).map((item) =>
      item.kind === "order" ? [item.audience, item.status] : [item.kind],
    );
  const isPlaced = [["seller", "pending_confirmation"]];
  expect(await inbox(sellers[0])).toEqual(isPlaced);
  expect(await inbox(sellers[1])).toEqual(isPlaced);
  expect(await inbox(buyers[0])).toEqual([]);

  actAs(sellers[0]);
  await rejectOrder(first, "sold-out");
  expect(await listNotifications(buyers[0])).toMatchObject([
    { status: "rejected", name: "Магазин 1", reason: "Товар закончился" },
  ]);
  expect(await inbox(sellers[0])).toEqual(isPlaced);
  expect(await inbox(sellers[1])).toEqual(isPlaced);
  expect(await inbox(buyers[1])).toEqual([]);
});

test("прочитанное гаснет, а пришедшее позже остаётся новым", async () => {
  const [first, second] = await orderFromBoth();
  actAs(sellers[0]);
  await advanceOrder(first, "accept");
  const [seen] = await listNotifications(buyers[0]);
  expect(seen.isNew).toBe(true);

  actAs(sellers[1]);
  await advanceOrder(second, "accept");
  expect(await countNewNotifications(buyers[0])).toBe(2);

  await markSeen(buyers[0], seen.createdAt);
  expect(await countNewNotifications(buyers[0])).toBe(1);
  const [latest] = await listNotifications(buyers[0]);
  await markSeen(buyers[0], latest.createdAt);
  expect(await countNewNotifications(buyers[0])).toBe(0);

  // Дата из будущего не должна спрятать следующие уведомления.
  await markSeen(buyers[0], new Date("2999-01-01"));
  // Время уведомлений хранится до миллисекунд: на быстрой базе события совпали бы.
  await db("SELECT pg_sleep(0.005)", []);
  await advanceOrder(second, "prepare");
  expect(await countNewNotifications(buyers[0])).toBe(1);
});

test("статистика продавца считает только его заказы за период", async () => {
  const [first, second] = await orderFromBoth();
  const shop = (await findShop(sellers[0]))!;
  const { total } = (
    await db("SELECT total FROM seller_orders WHERE id = $1", [first])
  ).rows[0];
  const none = { count: 0, total: "0" };
  expect(await getOrderStats(shop.id)).toEqual({
    completed: none,
    active: { count: 1, total },
    stopped: none,
  });

  actAs(sellers[0]);
  for (const step of ["accept", "prepare", "ready", "complete"]) {
    await advanceOrder(first, step);
  }
  actAs(buyers[0]);
  await cancelOrder(second);
  expect(await getOrderStats(shop.id)).toMatchObject({
    completed: { count: 1, total },
    active: none,
    stopped: none,
  });

  await db(
    "UPDATE seller_orders SET created_at = now() - interval '31 days' WHERE id = $1",
    [first],
  );
  expect(await getOrderStats(shop.id)).toMatchObject({ completed: none });
});
