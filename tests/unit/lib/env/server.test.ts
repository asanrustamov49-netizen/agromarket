import { expect, test } from "vitest";
import { parseServerEnv } from "@/lib/env/server";

test("принимает адрес PostgreSQL", () => {
  const DATABASE_URL = "postgresql://user:pass@localhost:5432/app";

  expect(parseServerEnv({ NODE_ENV: "test", DATABASE_URL })).toEqual({
    DATABASE_URL,
  });
});

test("называет неверную переменную, но не раскрывает её значение", () => {
  const parse = () =>
    parseServerEnv({ NODE_ENV: "test", DATABASE_URL: "secret-value" });

  expect(parse).toThrow("DATABASE_URL");
  expect(parse).not.toThrow("secret-value");
});
