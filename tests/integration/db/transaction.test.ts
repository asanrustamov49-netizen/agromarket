import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { getPool, withTransaction } from "@/lib/db";

const table = `transaction_test_${process.pid}`;

async function countRows(): Promise<number> {
  const { rows } = await getPool().query(
    `SELECT count(*)::int AS total FROM ${table}`,
  );
  return rows[0].total;
}

beforeAll(async () => {
  await getPool().query(
    `CREATE TABLE ${table} (
       price numeric(12,2) NOT NULL,
       updated_at timestamptz NOT NULL DEFAULT '2000-01-01'
     )`,
  );
  await getPool().query(
    `CREATE TRIGGER touch BEFORE UPDATE ON ${table}
     FOR EACH ROW EXECUTE FUNCTION set_updated_at()`,
  );
});

beforeEach(async () => {
  await getPool().query(`TRUNCATE ${table}`);
});

afterAll(async () => {
  await getPool().query(`DROP TABLE IF EXISTS ${table}`);
  await getPool().end();
});

test("успешная транзакция сохраняет изменения и возвращает результат", async () => {
  const price = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO ${table} (price) VALUES ($1) RETURNING price`,
      ["0.10"],
    );
    return rows[0].price;
  });

  expect(price).toBe("0.10");
  expect(await countRows()).toBe(1);
});

test("ошибка отменяет все изменения транзакции", async () => {
  const failure = new Error("сбой после записи");

  await expect(
    withTransaction(async (client) => {
      await client.query(`INSERT INTO ${table} (price) VALUES (1)`);
      throw failure;
    }),
  ).rejects.toBe(failure);

  expect(await countRows()).toBe(0);
});

test("set_updated_at обновляет время изменения строки", async () => {
  await getPool().query(`INSERT INTO ${table} (price) VALUES (1)`);

  const { rows } = await getPool().query(
    `UPDATE ${table} SET price = 2 RETURNING updated_at > '2000-01-01' AS touched`,
  );

  expect(rows[0].touched).toBe(true);
});
