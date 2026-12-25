import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { getPool } from "@/lib/db";
import { getAuth } from "@/modules/auth/server/auth";
import { blockUser } from "@/modules/auth/server/block-user";
import {
  getCurrentUser,
  requireAdmin,
} from "@/modules/auth/server/current-user";

const mocks = vi.hoisted(() => ({
  letters: [] as { to: string; subject: string; url: string }[],
  requestHeaders: new Headers(),
}));

vi.mock("@/modules/auth/server/send-auth-email", () => ({
  sendAuthEmail: async (letter: (typeof mocks.letters)[number]) => {
    mocks.letters.push(letter);
  },
}));
vi.mock("next/headers", () => ({ headers: async () => mocks.requestHeaders }));

const origin = "http://localhost:3000";
const emailDomain = `${randomUUID()}.test`;
const password = randomBytes(12).toString("hex");
const usedIps: string[] = [];
let ip = "";
let email = "";

function call(path: string, body?: object, cookie = "") {
  return getAuth().handler(
    new Request(path.startsWith("http") ? path : `${origin}/api/auth${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": ip,
        origin,
        cookie,
      },
      body: body && JSON.stringify(body),
    }),
  );
}

const cookiesOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");

const signUp = (extra = {}) =>
  call("/sign-up/email", { name: "Айбек", email, password, ...extra });
const signIn = (secret = password) =>
  call("/sign-in/email", { email, password: secret });

async function findUser() {
  const { rows } = await getPool().query(
    "SELECT id, role, email_verified FROM users WHERE email = $1",
    [email],
  );
  return rows[0];
}

async function countSessions(userId: string): Promise<number> {
  const { rows } = await getPool().query(
    "SELECT count(*)::int AS total FROM auth_sessions WHERE user_id = $1",
    [userId],
  );
  return rows[0].total;
}

async function registerAndSignIn(): Promise<string> {
  await signUp();
  await call(mocks.letters[0].url);
  const response = await signIn();
  expect(response.status).toBe(200);
  return cookiesOf(response);
}

async function findProviders(): Promise<string[]> {
  const { rows } = await getPool().query<{ provider_id: string }>(
    `SELECT provider_id FROM auth_accounts
     JOIN users ON users.id = user_id WHERE email = $1`,
    [email],
  );
  return rows.map((row) => row.provider_id);
}

/** Проходит вход через Google; ответ самого Google подменён. */
async function signInWithGoogle(): Promise<Response> {
  const start = await call("/sign-in/social", {
    provider: "google",
    callbackURL: "/account",
    errorCallbackURL: "/login",
  });
  const state = new URL((await start.json()).url).searchParams.get("state");
  const claims = Buffer.from(
    JSON.stringify({
      sub: randomUUID(),
      email: email.toUpperCase(),
      email_verified: true,
      name: "Гульнара",
    }),
  ).toString("base64url");
  vi.mocked(fetch).mockResolvedValueOnce(
    Response.json({
      access_token: "token",
      token_type: "Bearer",
      expires_in: 3600,
      id_token: `e30.${claims}.signature`,
    }),
  );

  return call(
    `/callback/google?code=test&state=${state}`,
    undefined,
    cookiesOf(start),
  );
}

beforeAll(() => {
  vi.stubEnv("BETTER_AUTH_URL", origin);
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("hex"));
  vi.stubEnv("GOOGLE_CLIENT_ID", "test-client");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-secret");
  // На весь файл: ни один тест не должен дойти до настоящего Google.
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Сеть закрыта"));
});

beforeEach(() => {
  mocks.letters.length = 0;
  mocks.requestHeaders = new Headers();
  email = `${randomUUID()}@${emailDomain}`;
  // Свой адрес у каждого теста, чтобы счётчики попыток не пересекались.
  ip = `10.${randomBytes(3).join(".")}`;
  usedIps.push(ip);
});

afterAll(async () => {
  await getPool().query("DELETE FROM users WHERE email LIKE $1", [
    `%@${emailDomain}`,
  ]);
  await getPool().query(
    "DELETE FROM auth_rate_limits WHERE split_part(key, '|', 1) = ANY($1)",
    [usedIps],
  );
  await getPool().end();
});

test("вход открывается только после подтверждения почты", async () => {
  expect((await signUp()).status).toBe(200);
  expect((await signIn("wrong-password")).status).toBe(401);
  expect((await signIn()).status).toBe(403);

  // Письмо приходит и при регистрации, и при входе до подтверждения.
  expect(mocks.letters).toHaveLength(2);
  const verified = await call(mocks.letters[1].url);
  expect(verified.headers.get("location")).toBe("/login?verified=1");

  const response = await signIn();
  expect(response.status).toBe(200);
  expect(response.headers.getSetCookie().join()).toMatch(/HttpOnly/i);
});

test("роль нельзя назначить себе ни при регистрации, ни позже", async () => {
  await signUp({ role: "admin" });
  expect((await findUser()).role).toBe("customer");

  await call(mocks.letters[0].url);
  const cookie = cookiesOf(await signIn());

  expect((await call("/update-user", { role: "admin" }, cookie)).ok).toBe(
    false,
  );
  expect((await findUser()).role).toBe("customer");
});

test("повторная регистрация не выдаёт, что аккаунт уже есть", async () => {
  const first = await signUp();
  const second = await signUp({ password: "another-password" });
  expect(second.status).toBe(first.status);
  expect(Object.keys((await second.json()).user).sort()).toEqual(
    Object.keys((await first.json()).user).sort(),
  );

  await call(mocks.letters[0].url);
  expect((await signIn("another-password")).status).toBe(401);
});

test("восстановление пароля отвечает одинаково для любой почты", async () => {
  await signUp();
  const known = await call("/request-password-reset", { email });
  const unknown = await call("/request-password-reset", {
    email: `nobody@${emailDomain}`,
  });

  expect(unknown.status).toBe(known.status);
  expect(await unknown.json()).toEqual(await known.json());
});

test("новый пароль завершает старые сессии, а ссылка одноразовая", async () => {
  await registerAndSignIn();
  const { id } = await findUser();
  await call("/request-password-reset", { email });
  const letter = mocks.letters.find(
    ({ subject }) => subject === "Новый пароль",
  );
  const token = new URL(letter!.url).pathname.split("/").at(-1);
  const reset = (newPassword: string) =>
    call("/reset-password", { token, newPassword });

  expect((await reset("brand-new-password")).status).toBe(200);
  expect(await countSessions(id)).toBe(0);
  expect((await reset("second-new-password")).ok).toBe(false);
});

test("выход удаляет сессию на сервере", async () => {
  const cookie = await registerAndSignIn();
  await call("/sign-out", {}, cookie);

  expect(await countSessions((await findUser()).id)).toBe(0);
});

test("блокировка завершает сессии и закрывает вход", async () => {
  mocks.requestHeaders = new Headers({ cookie: await registerAndSignIn() });
  const { id } = await findUser();
  expect(await getCurrentUser()).toMatchObject({ id, role: "customer" });

  await blockUser(id);

  expect(await getCurrentUser()).toBeNull();
  expect((await signIn()).status).toBe(403);
  expect(await countSessions(id)).toBe(0);
});

test("служебный раздел открывается только администратору", async () => {
  await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT");

  mocks.requestHeaders = new Headers({ cookie: await registerAndSignIn() });
  await expect(requireAdmin()).rejects.toThrow("404");

  await getPool().query("UPDATE users SET role = 'admin' WHERE email = $1", [
    email,
  ]);
  expect(await requireAdmin()).toMatchObject({ email, role: "admin" });
});

test("подбор пароля ограничивается", async () => {
  const statuses: number[] = [];
  for (let attempt = 0; attempt < 5; attempt++) {
    statuses.push((await signIn("wrong-password")).status);
  }

  expect(statuses[0]).toBe(401);
  expect(statuses.at(-1)).toBe(429);
});

test("вход через Google не присоединяется к чужому аккаунту по email", async () => {
  await registerAndSignIn();

  const callback = await signInWithGoogle();

  expect(callback.headers.get("location")).toContain(
    "error=account_not_linked",
  );
  expect(await findProviders()).toEqual(["credential"]);
});

test("новый пользователь Google входит, а сброс пароля не добавляет второй способ", async () => {
  const callback = await signInWithGoogle();
  expect(callback.headers.get("location")).toBe("/account");

  mocks.requestHeaders = new Headers({ cookie: cookiesOf(callback) });
  expect(await getCurrentUser()).toMatchObject({ email, role: "customer" });

  await call("/request-password-reset", { email });
  expect(mocks.letters).toEqual([
    { to: email, subject: "Войдите через Google", url: `${origin}/login` },
  ]);
  expect(await findProviders()).toEqual(["google"]);
});
