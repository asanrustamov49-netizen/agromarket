import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { buyable, seenLine } from "@/modules/cart/cart";
import { listCart, saveCartItem } from "@/modules/cart/server/cart";
import { findProduct } from "@/modules/catalog/server/listing";
import { listNotifications } from "@/modules/notifications/server/notifications";
import {
  advanceOrder,
  cancelOrder,
  withdrawOrder,
} from "@/modules/orders/actions";
import { listOrders } from "@/modules/orders/server/orders";
import { cancelOverdueOrders } from "@/modules/orders/server/overdue";
import { placeOrder } from "@/modules/orders/server/place-order";
import { submitComplaint, togglePaused } from "@/modules/products/actions";
import { getComplaintState } from "@/modules/products/server/complaints";
import { findShop, saveShop } from "@/modules/sellers/server/shop";

const mocks = vi.hoisted(() => ({ user: { id: "", name: "Тест" } }));
vi.mock("@/modules/auth/server/current-user", () => ({
  requireUser: async () => mocks.user,
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const db = (text: string, values: unknown[]) => getPool().query(text, values);
const domain = `${randomUUID()}.test`;
const actAs = (id: string) => void (mocks.user = { id, name: "Тест" });
let users: string[] = [];
let seller = "";
let buyer = "";
let shopId = "";
let product = "";

async function clean() {
  await db("DELETE FROM orders WHERE customer_id = ANY($1)", [users]);
  await db("DELETE FROM audit_log WHERE subject_id = ANY($1)", [
    [shopId, product].filter(Boolean),
  ]);
  await db("DELETE FROM products WHERE seller_id = $1", [shopId]);
}

beforeAll(async () => {
  const { rows } = await db(
    `INSERT INTO users (name, email, phone)
     SELECT 'Тест', n || '@' || $1, '+996555123456' FROM generate_series(1, 5) AS n
     RETURNING id`,
    [domain],
  );
  users = rows.map(({ id }) => id);
  [seller, buyer] = users;
  await saveShop(seller, {
    name: "Магазин",
    regionCode: "KG-Y",
    pickupPlace: "Бостери, 5",
  });
  shopId = (await findShop(seller))!.id;
});

beforeEach(async () => {
  await clean();
  await db(
    "UPDATE sellers SET missed_orders = 0, suspended_at = NULL, is_demo = false WHERE id = $1",
    [shopId],
  );
  const { rows } = await db(
    `INSERT INTO products (seller_id, category_slug, name, photo_key, unit, price, stock)
     VALUES ($1, 'vegetables', 'Морковь', 'a.jpg', 'kg', 40, 10) RETURNING id`,
    [shopId],
  );
  product = rows[0].id;
});

afterAll(async () => {
  await clean();
  await db("DELETE FROM sellers WHERE id = $1", [shopId]);
  await db("DELETE FROM users WHERE id = ANY($1)", [users]);
  await getPool().end();
});

const stock = async () =>
  (await db("SELECT stock FROM products WHERE id = $1", [product])).rows[0]
    .stock;
const actions = async (subject: string) =>
  (
    await db("SELECT action FROM audit_log WHERE subject_id = $1", [subject])
  ).rows.map(({ action }) => action);

/** Заказ на 1 кг, оформленный столько часов назад. */
async function order(hoursAgo = 0): Promise<string> {
  await saveCartItem(buyer, product, "1");
  const seen = buyable(await listCart(buyer)).map(seenLine);
  const placed = await placeOrder(
    buyer,
    { key: randomUUID(), name: "Тест", phone: "+996555123456" },
    seen,
  );
  if (!("id" in placed)) throw new Error("Заказ не создан");
  const { rows } = await db(
    `UPDATE seller_orders SET created_at = now() - $2 * interval '1 hour'
     WHERE order_id = $1 RETURNING id`,
    [placed.id, hoursAgo],
  );
  return rows[0].id;
}

const partOf = async (id: string) =>
  (await listOrders(buyer))
    .flatMap(({ parts }) => parts)
    .find((part) => part.id === id);

test("через 48 часов заказ отменяет система, остаток возвращается один раз", async () => {
  const late = await order(49);
  const fresh = await order(47);
  actAs(seller);
  expect(await advanceOrder(late, "accept")).toHaveProperty("errors.order");
  actAs(buyer);
  expect(await cancelOrder(late)).toHaveProperty("errors.order");

  await Promise.all([cancelOverdueOrders(), cancelOverdueOrders()]);
  expect(await stock()).toBe("9.0");
  expect(await partOf(late)).toMatchObject({
    status: "cancelled",
    cancelledBy: "system",
  });
  expect(await partOf(fresh)).toMatchObject({
    status: "pending_confirmation",
    cancelledBy: null,
  });
  for (const id of [seller, buyer]) {
    expect(await listNotifications(id)).toContainEqual(
      expect.objectContaining({ status: "cancelled", cancelledBy: "system" }),
    );
  }
});

test("через сутки продавец получает напоминание, после ответа оно исчезает", async () => {
  const id = await order(25);
  const reminders = async (user: string) =>
    (await listNotifications(user)).filter(({ kind }) => kind === "reminder");
  expect(await reminders(seller)).toHaveLength(1);
  expect(await reminders(buyer)).toHaveLength(0);

  actAs(seller);
  await advanceOrder(id, "accept");
  expect(await reminders(seller)).toHaveLength(0);
});

test("принятый заказ отменяет только продавец и с причиной", async () => {
  const id = await order();
  actAs(seller);
  expect(await withdrawOrder(id, "asked")).toHaveProperty("errors.order");
  await advanceOrder(id, "accept");
  await advanceOrder(id, "prepare");

  actAs(buyer);
  expect(await cancelOrder(id)).toHaveProperty("errors.order");
  expect(await withdrawOrder(id, "asked")).toHaveProperty("errors.order");
  actAs(seller);
  expect(await withdrawOrder(id, "")).toHaveProperty("errors.reason");
  expect(await withdrawOrder(id, "asked")).toEqual({ saved: true });

  expect(await stock()).toBe("10.0");
  expect(await partOf(id)).toMatchObject({
    status: "cancelled",
    cancelledBy: "seller",
    reason: "Покупатель попросил отменить",
  });
});

test("три заказа подряд без ответа приостанавливают магазин", async () => {
  await order(50);
  await order(50);
  await cancelOverdueOrders();
  const answered = await order();
  actAs(seller);
  await advanceOrder(answered, "accept");

  await order(50);
  await order(50);
  await cancelOverdueOrders();
  expect((await findShop(seller))!.isSuspended).toBe(false);

  const waiting = await order();
  await order(50);
  await Promise.all([cancelOverdueOrders(), cancelOverdueOrders()]);
  expect((await findShop(seller))!.isSuspended).toBe(true);
  expect(await actions(shopId)).toEqual(["shop.suspended"]);
  expect(await findProduct(product)).toBeUndefined();
  expect(await saveCartItem(buyer, product, "1")).toBe("Товар снят с продажи");
  // Уже полученный заказ продавец может закончить.
  expect(await advanceOrder(waiting, "accept")).toEqual({ saved: true });
});

test("демо-магазин не приостанавливается", async () => {
  await db("UPDATE sellers SET is_demo = true WHERE id = $1", [shopId]);
  for (let count = 0; count < 3; count += 1) await order(50);
  await cancelOverdueOrders();
  expect((await findShop(seller))!.isSuspended).toBe(false);
});

test("товар скрывают жалобы трёх разных людей, продавец вернуть его не может", async () => {
  const complain = (user: string) => {
    actAs(user);
    return submitComplaint(product, "mismatch");
  };
  await saveCartItem(buyer, product, "1");
  const seen = buyable(await listCart(buyer)).map(seenLine);

  await complain(seller);
  expect(await getComplaintState(seller, product)).toBe("own");
  await complain(users[1]);
  await complain(users[1]);
  expect(await submitComplaint(product, "")).toHaveProperty("errors.reason");
  expect(await getComplaintState(users[1], product)).toBe("sent");
  expect(await findProduct(product)).toBeDefined();

  await Promise.all([complain(users[2]), complain(users[3])]);
  expect(await findProduct(product)).toBeUndefined();
  expect(await actions(product)).toEqual(["product.hidden"]);
  expect(await listNotifications(seller)).toMatchObject([
    { kind: "hidden", name: "Морковь" },
  ]);

  actAs(seller);
  await togglePaused(product, false);
  expect(await findProduct(product)).toBeUndefined();
  expect(
    await placeOrder(
      buyer,
      { key: randomUUID(), name: "Тест", phone: "+996555123456" },
      seen,
    ),
  ).toEqual({ changed: ["Морковь"] });
});
