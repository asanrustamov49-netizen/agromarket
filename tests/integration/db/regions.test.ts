import { afterAll, expect, test } from "vitest";
import { getPool } from "@/lib/db";

afterAll(() => getPool().end());

test("справочник содержит семь областей, Бишкек и город Ош", async () => {
  const { rows } = await getPool().query<{ code: string; name: string }>(
    "SELECT code, name FROM regions ORDER BY sort_order",
  );

  expect(rows).toHaveLength(9);
  expect(rows.filter(({ name }) => name.endsWith("область"))).toHaveLength(7);
  expect(rows).toContainEqual({ code: "KG-GO", name: "Город Ош" });
  expect(rows).toContainEqual({ code: "KG-O", name: "Ошская область" });
});
