import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { submitShop } from "@/modules/sellers/actions";
import { findShop } from "@/modules/sellers/server/shop";
import { getPhone } from "@/modules/users/server/profile";

const current = vi.hoisted(() => ({ userId: "" }));
vi.mock("@/modules/auth/server/current-user", () => ({
  requireUser: async () => ({ id: current.userId }),
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const domain = `${randomUUID()}.test`;

function toForm(values: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
}

async function createUser(): Promise<string> {
  const { rows } = await getPool().query<{ id: string }>(
    "INSERT INTO users (name, email) VALUES ('Тест', $1) RETURNING id",
    [`${randomUUID()}@${domain}`],
  );
  return rows[0].id;
}

beforeEach(async () => {
  current.userId = await createUser();
});

afterAll(async () => {
  const email = `%@${domain}`;
  await getPool().query(
    "DELETE FROM sellers USING users WHERE users.id = user_id AND email LIKE $1",
    [email],
  );
  await getPool().query("DELETE FROM users WHERE email LIKE $1", [email]);
  await getPool().end();
});

const shop = {
  name: "Сад Айгуль",
  regionCode: "KG-Y",
  pickupPlace: "Бостери, 5",
};

test("магазин открывается сразу, телефон спрашивается один раз", async () => {
  expect(await submitShop({}, toForm(shop))).toHaveProperty("errors.phone");
  expect(await findShop(current.userId)).toBeUndefined();

  const opened = await submitShop({}, toForm({ ...shop, phone: "0555123456" }));
  expect(opened).toEqual({ saved: true });
  expect(await getPhone(current.userId)).toBe("+996555123456");

  // Телефон уже в профиле: форма его не присылает, а подмену сервер не примет.
  const renamed = { ...shop, name: "Новое имя", phone: "0700000000" };
  expect(await submitShop({}, toForm(renamed))).toEqual({ saved: true });
  expect(await findShop(current.userId)).toMatchObject({ name: "Новое имя" });
  expect(await getPhone(current.userId)).toBe("+996555123456");
});

test("два одновременных запроса открывают один магазин владельца сессии", async () => {
  const stranger = await createUser();
  const form = { ...shop, phone: "0555123456", userId: stranger };
  await Promise.all([
    submitShop({}, toForm(form)),
    submitShop({}, toForm(form)),
  ]);

  const { rows } = await getPool().query(
    "SELECT user_id FROM sellers WHERE user_id = ANY($1)",
    [[current.userId, stranger]],
  );
  expect(rows).toEqual([{ user_id: current.userId }]);
});

test("неизвестная область отклоняется", async () => {
  const form = { ...shop, regionCode: "KG-XX", phone: "0555123456" };
  expect(await submitShop({}, toForm(form))).toHaveProperty(
    "errors.regionCode",
  );
});
