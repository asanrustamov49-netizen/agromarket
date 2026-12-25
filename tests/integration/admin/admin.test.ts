import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { overrideOrder, submitDecision } from "@/modules/admin/actions";
import type { Decision } from "@/modules/admin/decisions";
import { listAudit } from "@/modules/admin/server/audit";
import { listFeaturedChoices } from "@/modules/admin/server/featured";
import { findAdminOrder, listAdminOrders } from "@/modules/admin/server/orders";
import { getOverview, listCases } from "@/modules/admin/server/overview";
import { listPeople } from "@/modules/admin/server/people";
import { findProduct, listProducts } from "@/modules/catalog/server/listing";
import { listNotifications } from "@/modules/notifications/server/notifications";
import { listOrders } from "@/modules/orders/server/orders";
import { addComplaint } from "@/modules/products/server/complaints";
import { findShop, saveShop } from "@/modules/sellers/server/shop";

// Роль здесь намеренно не проверяется: действие обязано отказать само, в базе.
const mocks = vi.hoisted(() => ({ user: { id: "" } }));
vi.mock("@/modules/auth/server/current-user", () => ({
  requireAdmin: async () => mocks.user,
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const db = (text: string, values: unknown[]) => getPool().query(text, values);
const domain = `${randomUUID()}.test`;
const shopName = `Магазин ${domain}`;
let users: string[] = [];
let admin = "";
let seller = "";
let buyer = "";
let shopId = "";
let product = "";

const as = (id: string) => void (mocks.user = { id });
const list = { q: domain, show: "", page: 1 };

async function clean() {
  await db("DELETE FROM audit_log WHERE actor_id = ANY($1)", [users]);
  await db("DELETE FROM audit_log WHERE subject_id = ANY($1)", [
    [shopId, product].filter(Boolean),
  ]);
  await db("DELETE FROM orders WHERE customer_id = ANY($1)", [users]);
  await db("DELETE FROM products WHERE seller_id = $1", [shopId || null]);
}

beforeAll(async () => {
  const { rows } = await db(
    `INSERT INTO users (name, email, phone, role)
     SELECT 'Тест', n || '@' || $1, '+996555123456',
       CASE n WHEN 1 THEN 'admin' ELSE 'customer' END
     FROM generate_series(1, 5) AS n RETURNING id`,
    [domain],
  );
  users = rows.map(({ id }) => id);
  [admin, seller, buyer] = users;
  await saveShop(seller, {
    name: shopName.slice(0, 60),
    regionCode: "KG-Y",
    pickupPlace: "Бостери, 5",
  });
  shopId = (await findShop(seller))!.id;
});

beforeEach(async () => {
  await clean();
  as(admin);
  await db("UPDATE users SET is_blocked = false WHERE id = ANY($1)", [users]);
  await db(
    `UPDATE sellers SET missed_orders = 0, suspended_at = NULL,
       suspended_by = NULL, suspension_reviewed_at = NULL WHERE id = $1`,
    [shopId],
  );
  const { rows } = await db(
    `INSERT INTO products (seller_id, category_slug, name, photo_key, unit, price, stock)
     VALUES ($1, 'vegetables', 'Морковь', 'a.jpg', 'kg', 40, 9) RETURNING id`,
    [shopId],
  );
  product = rows[0].id;
});

afterAll(async () => {
  await db(
    "UPDATE sellers SET suspended_by = NULL, suspended_at = NULL WHERE id = $1",
    [shopId],
  );
  await clean();
  await db("DELETE FROM sellers WHERE id = $1", [shopId]);
  await db("DELETE FROM users WHERE id = ANY($1)", [users]);
  await getPool().end();
});

const journal = async () =>
  (
    await db("SELECT action FROM audit_log WHERE actor_id = $1 ORDER BY id", [
      admin,
    ])
  ).rows.map(({ action }) => action);
const isVisible = async () => (await findProduct(product)) !== undefined;
const caseIds = async (isDecided: boolean) =>
  (await listCases(isDecided)).map(({ id }) => id);

/** Заказ на 1 кг в нужном состоянии; остаток после него — 9. */
async function order(status: string): Promise<string> {
  const { rows } = await db(
    `WITH placed AS (
       INSERT INTO orders (customer_id, idempotency_key, customer_name, customer_phone, total)
       VALUES ($1, gen_random_uuid(), 'Тест', '+996555123456', 40) RETURNING id),
     part AS (
       INSERT INTO seller_orders (order_id, seller_id, shop_name, region_name, pickup_place, status, total)
       SELECT id, $2, 'Магазин', 'Область', 'Место', $4, 40 FROM placed RETURNING id)
     INSERT INTO order_items (seller_order_id, product_id, name, unit, price, quantity, amount)
     SELECT id, $3, 'Морковь', 'kg', 40, 1, 40 FROM part
     RETURNING seller_order_id AS id`,
    [buyer, shopId, product, status],
  );
  return rows[0].id;
}
const stock = async () =>
  (await db("SELECT stock FROM products WHERE id = $1", [product])).rows[0]
    .stock;

async function hideByComplaints() {
  for (const id of users.slice(2)) await addComplaint(id, product, "fraud");
}

test("не администратор ничего не меняет, даже обойдя проверку страницы", async () => {
  const id = await order("accepted");
  for (const person of [buyer, seller]) {
    as(person);
    for (const [decision, subject] of [
      ["shop.suspended", shopId],
      ["user.blocked", users[4]],
      ["product.featured", product],
    ] as [Decision, string][]) {
      expect(await submitDecision(decision, subject)).toHaveProperty("errors");
    }
    expect(await overrideOrder(id, "fraud")).toHaveProperty("errors");
  }
  expect(await stock()).toBe("9.0");
  expect(await isVisible()).toBe(true);

  // Права пропадают вместе с блокировкой.
  await db("UPDATE users SET is_blocked = true WHERE id = $1", [admin]);
  as(admin);
  expect(await submitDecision("shop.suspended", shopId)).toHaveProperty(
    "errors",
  );
});

test("товар, скрытый по жалобам, можно оставить скрытым и вернуть позже", async () => {
  await hideByComplaints();
  const waiting = (await listCases(false)).find(({ id }) => id === product);
  expect(waiting?.complaints).toEqual([{ reason: "fraud", count: 3 }]);

  expect(await submitDecision("product.kept", product)).toEqual({
    saved: true,
  });
  expect(await caseIds(false)).not.toContain(product);
  expect(await caseIds(true)).toContain(product);
  expect(await isVisible()).toBe(false);

  expect(await submitDecision("product.restored", product)).toEqual({
    saved: true,
  });
  expect(await isVisible()).toBe(true);
  // Повторное нажатие ничего не делает и не пишет в журнал второй раз.
  expect(await submitDecision("product.restored", product)).toHaveProperty(
    "errors",
  );
  expect(await journal()).toEqual(["product.kept", "product.restored"]);
});

test("магазин, остановленный сайтом, возвращается с чистым счётом", async () => {
  await db(
    "UPDATE sellers SET missed_orders = 3, suspended_at = now() WHERE id = $1",
    [shopId],
  );
  expect(await caseIds(false)).toContain(shopId);
  await submitDecision("shop.kept", shopId);
  expect(await caseIds(false)).not.toContain(shopId);
  expect(await caseIds(true)).toContain(shopId);

  await submitDecision("shop.restored", shopId);
  expect(await isVisible()).toBe(true);
  const { rows } = await db("SELECT missed_orders FROM sellers WHERE id = $1", [
    shopId,
  ]);
  expect(rows[0].missed_orders).toBe(0);
});

test("продавец видит, что магазин остановил администратор", async () => {
  await submitDecision("shop.suspended", shopId);
  expect(await isVisible()).toBe(false);
  expect(await findShop(seller)).toMatchObject({
    isSuspended: true,
    isSuspendedByAdmin: true,
  });
  expect(await listNotifications(seller)).toContainEqual(
    expect.objectContaining({ kind: "suspended", byAdmin: true }),
  );
  expect(await caseIds(false)).not.toContain(shopId);
});

test("блокировка продавца убирает его магазин, администратора блокировать нельзя", async () => {
  await submitDecision("user.blocked", seller);
  expect(await isVisible()).toBe(false);
  expect(await journal()).toEqual(["shop.suspended", "user.blocked"]);
  // Пока человек заблокирован, его магазин не вернуть.
  expect(await submitDecision("shop.restored", shopId)).toHaveProperty(
    "errors",
  );
  await submitDecision("user.unblocked", seller);
  expect(await submitDecision("shop.restored", shopId)).toEqual({
    saved: true,
  });
  expect(await submitDecision("user.blocked", admin)).toHaveProperty("errors");
});

test("отмена администратором возвращает остаток один раз и видна обеим сторонам", async () => {
  const id = await order("ready_for_pickup");
  expect(await overrideOrder(id, "")).toHaveProperty("errors.reason");
  const results = await Promise.all([
    overrideOrder(id, "silent"),
    overrideOrder(id, "silent"),
  ]);
  expect(results.filter(({ saved }) => saved)).toHaveLength(1);
  expect(await stock()).toBe("10.0");
  expect(await journal()).toEqual(["order.cancelled"]);

  const [{ parts }] = await listOrders(buyer);
  expect(parts[0]).toMatchObject({
    status: "cancelled",
    cancelledBy: "admin",
    reason: "Продавец не выполняет заказ",
  });
  for (const person of [buyer, seller]) {
    expect(await listNotifications(person)).toContainEqual(
      expect.objectContaining({ kind: "order", cancelledBy: "admin" }),
    );
  }
  expect((await findAdminOrder(id))?.events).toEqual([
    expect.objectContaining({ status: "cancelled", by: "admin" }),
  ]);
  expect(await overrideOrder(await order("completed"), "fraud")).toHaveProperty(
    "errors",
  );
});

test("выбранный товар попадает в «Популярное», скрытый оттуда выпадает", async () => {
  const popular = async () =>
    (await listProducts({ isFeatured: true, inStock: true, limit: 50 })).map(
      ({ id }) => id,
    );
  await submitDecision("product.featured", product);
  expect(await popular()).toContain(product);

  await hideByComplaints();
  expect(await popular()).not.toContain(product);
  // Убрать его из выбора всё ещё можно.
  expect(await listFeaturedChoices(domain)).toContainEqual(
    expect.objectContaining({ id: product, isFeatured: true, isOnSale: false }),
  );
  await submitDecision("product.unfeatured", product);
  expect(await journal()).toEqual(["product.featured", "product.unfeatured"]);
});

test("списки находят людей, заказы и записи журнала", async () => {
  const id = await order("accepted");
  await submitDecision("shop.suspended", shopId);

  const people = await listPeople(list);
  expect(people.rows).toHaveLength(5);
  expect(people.rows.find((person) => person.id === seller)).toMatchObject({
    shopId,
    isSuspended: true,
    products: 1,
  });
  expect(
    (await listPeople({ ...list, show: "stopped" })).rows.map(({ id }) => id),
  ).toEqual([seller]);

  const { number } = (await findAdminOrder(id))!;
  for (const [show, found] of [
    ["", 1],
    ["finished", 0],
  ] as const) {
    const orders = await listAdminOrders({ q: `№ ${number}`, show, page: 1 });
    expect(orders.rows).toHaveLength(found);
  }
  const audit = await listAudit({ ...list, show: "admin" });
  expect(audit.rows).toEqual([
    expect.objectContaining({ action: "shop.suspended", actor: "Тест" }),
  ]);
  expect((await getOverview()).shops).toBeGreaterThan(0);
});
