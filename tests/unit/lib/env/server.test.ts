import { expect, test } from "vitest";
import { parseAuthEnv, parseServerEnv } from "@/lib/env/server";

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

test("вход работает без ключей Google, но не с одним из двух", () => {
  const env = {
    NODE_ENV: "test" as const,
    BETTER_AUTH_URL: "http://localhost:3000",
    BETTER_AUTH_SECRET: "x".repeat(32),
    GOOGLE_CLIENT_ID: "",
  };

  expect(parseAuthEnv(env).GOOGLE_CLIENT_ID).toBeUndefined();
  expect(() => parseAuthEnv({ ...env, GOOGLE_CLIENT_ID: "id" })).toThrow(
    "GOOGLE_CLIENT_SECRET",
  );
});
