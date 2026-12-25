import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { getPool } from "@/lib/db";
import { parseAuthEnv } from "@/lib/env/server";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../password-policy";
import { isEmailLoginEnabled } from "./email-login";
import { sendAuthEmail } from "./send-auth-email";

const HOUR = 60 * 60;
const DAY = 24 * HOUR;
const MAX_NAME_LENGTH = 100;

async function isBlocked(userId: string): Promise<boolean> {
  const { rows } = await getPool().query<{ is_blocked: boolean }>(
    "SELECT is_blocked FROM users WHERE id = $1",
    [userId],
  );
  return rows[0]?.is_blocked ?? true;
}

async function hasPassword(userId: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    "SELECT 1 FROM auth_accounts WHERE user_id = $1 AND provider_id = 'credential'",
    [userId],
  );
  return rowCount === 1;
}

function createAuth() {
  const env = parseAuthEnv(process.env);

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: getPool(),
    telemetry: { enabled: false },
    advanced: { database: { generateId: "uuid" } },
    // Профиль меняет модуль users со своей проверкой данных.
    disabledPaths: ["/update-user"],

    user: {
      modelName: "users",
      fields: {
        emailVerified: "email_verified",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
      // input: false — значения из запроса браузера отклоняются.
      additionalFields: {
        role: {
          type: ["customer", "admin"],
          required: true,
          defaultValue: "customer",
          input: false,
        },
        isBlocked: {
          type: "boolean",
          required: true,
          defaultValue: false,
          input: false,
          fieldName: "is_blocked",
        },
      },
    },
    session: {
      modelName: "auth_sessions",
      fields: {
        userId: "user_id",
        expiresAt: "expires_at",
        ipAddress: "ip_address",
        userAgent: "user_agent",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
      expiresIn: 30 * DAY,
      // Server Components не могут продлить cookie, поэтому срок фиксированный.
      disableSessionRefresh: true,
    },
    account: {
      modelName: "auth_accounts",
      fields: {
        userId: "user_id",
        providerId: "provider_id",
        accountId: "account_id",
        accessToken: "access_token",
        refreshToken: "refresh_token",
        idToken: "id_token",
        accessTokenExpiresAt: "access_token_expires_at",
        refreshTokenExpiresAt: "refresh_token_expires_at",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
      encryptOAuthTokens: true,
      // AUTH-10: второй способ входа подключается только после входа первым.
      accountLinking: { disableImplicitLinking: true },
    },
    verification: {
      modelName: "auth_verifications",
      fields: {
        expiresAt: "expires_at",
        createdAt: "created_at",
        updatedAt: "updated_at",
      },
      storeIdentifier: "hashed",
    },
    // Память не общая у нескольких серверов, поэтому счётчики хранит база.
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "auth_rate_limits",
      fields: { lastRequest: "last_request" },
    },

    emailAndPassword: {
      enabled: isEmailLoginEnabled(),
      requireEmailVerification: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      resetPasswordTokenExpiresIn: HOUR,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        // AUTH-10: сброс пароля не должен добавлять его аккаунту Google.
        const letter = (await hasPassword(user.id))
          ? { subject: "Новый пароль", url }
          : {
              subject: "Войдите через Google",
              url: `${env.BETTER_AUTH_URL}/login`,
            };
        await sendAuthEmail({ to: user.email, ...letter });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      expiresIn: HOUR,
      sendVerificationEmail: ({ user, url }) => {
        const link = new URL(url);
        link.searchParams.set("callbackURL", "/login?verified=1");
        return sendAuthEmail({
          to: user.email,
          subject: "Подтвердите почту",
          url: link.href,
        });
      },
    },
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          }
        : undefined,

    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              name: user.name.trim().slice(0, MAX_NAME_LENGTH) || "Покупатель",
            },
          }),
        },
      },
      session: {
        create: {
          before: async (session) => {
            if (await isBlocked(session.userId)) {
              throw new APIError("FORBIDDEN", { code: "ACCOUNT_BLOCKED" });
            }
          },
        },
      },
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

/** Создаётся при первом обращении, чтобы сборке не требовались секреты. */
export function getAuth() {
  auth ??= createAuth();
  return auth;
}
