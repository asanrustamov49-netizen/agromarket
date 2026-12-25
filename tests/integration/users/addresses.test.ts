import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { saveAddress, saveProfile } from "@/modules/users/actions";
import {
  createAddress,
  deleteAddress,
  findAddress,
  listAddresses,
  setDefaultAddress,
  updateAddress,
} from "@/modules/users/server/addresses";
import { getPhone } from "@/modules/users/server/profile";

const current = vi.hoisted(() => ({ userId: "" }));
vi.mock("@/modules/auth/server/current-user", () => ({
  requireUser: async () => ({ id: current.userId }),
}));
vi.mock("next/cache", () => ({ refresh: () => {} }));

const domain = `${randomUUID()}.test`;
const address = {
  regionCode: "KG-C",
  locality: "Кант",
  street: "Ленина, 5",
  instructions: null,
};
let owner = "";
let stranger = "";

async function createUser(): Promise<string> {
  const { rows } = await getPool().query<{ id: string }>(
    "INSERT INTO users (name, email) VALUES ('Тест', $1) RETURNING id",
    [`${randomUUID()}@${domain}`],
  );
  return rows[0].id;
}

function toForm(values: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
}

beforeEach(async () => {
  [owner, stranger] = await Promise.all([createUser(), createUser()]);
  current.userId = owner;
});

afterAll(async () => {
  await getPool().query("DELETE FROM users WHERE email LIKE $1", [
    `%@${domain}`,
  ]);
  await getPool().end();
});

test("чужой адрес нельзя прочитать, изменить, удалить или сделать основным", async () => {
  await createAddress(owner, address);
  const [{ id }] = await listAddresses(owner);

  expect(await listAddresses(stranger)).toEqual([]);
  expect(await findAddress(stranger, id)).toBeUndefined();
  expect(
    await updateAddress(stranger, id, { ...address, street: "Чужая" }),
  ).toBe(false);
  await deleteAddress(stranger, id);
  await setDefaultAddress(stranger, id);

  expect(await findAddress(owner, id)).toMatchObject({
    street: "Ленина, 5",
    isDefault: true,
  });
});

test("основным остаётся ровно один адрес даже при одновременном создании", async () => {
  await Promise.all([1, 2, 3].map(() => createAddress(owner, address)));
  const created = await listAddresses(owner);
  expect(created.map(({ isDefault }) => isDefault)).toEqual([
    true,
    false,
    false,
  ]);

  await setDefaultAddress(owner, created[2].id);
  const updated = await listAddresses(owner);
  expect(updated.filter(({ isDefault }) => isDefault)).toMatchObject([
    { id: created[2].id },
  ]);
});

test("в области нужен населённый пункт, а в Бишкеке он не сохраняется", async () => {
  const form = { regionCode: "KG-C", street: "Мира, 1", locality: "" };
  expect(await saveAddress(null, {}, toForm(form))).toHaveProperty(
    "errors.locality",
  );
  expect(
    await saveAddress(null, {}, toForm({ ...form, regionCode: "KG-XX" })),
  ).toHaveProperty("errors.regionCode");

  await expect(
    saveAddress(
      null,
      {},
      toForm({ ...form, regionCode: "KG-GB", locality: "Кант" }),
    ),
  ).rejects.toThrow("NEXT_REDIRECT");
  expect(await listAddresses(owner)).toMatchObject([
    { regionName: "Бишкек", locality: null },
  ]);
});

test("профиль сохраняет телефон в E.164 и игнорирует лишние поля", async () => {
  const saved = await saveProfile(
    {},
    toForm({ name: " Айбек ", phone: "0555 123 456", role: "admin" }),
  );
  expect(saved).toEqual({ saved: true });
  expect(await getPhone(owner)).toBe("+996555123456");

  const { rows } = await getPool().query(
    "SELECT name, role FROM users WHERE id = $1",
    [owner],
  );
  expect(rows).toEqual([{ name: "Айбек", role: "customer" }]);

  expect(
    await saveProfile({}, toForm({ name: "Айбек", phone: "12" })),
  ).toHaveProperty("errors.phone");
});
