import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

const optionalKey = z
  .string()
  .optional()
  .transform((value) => value || undefined);

const authEnvSchema = z
  .object({
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    BETTER_AUTH_SECRET: z.string().min(32),
    GOOGLE_CLIENT_ID: optionalKey,
    GOOGLE_CLIENT_SECRET: optionalKey,
  })
  .refine(
    (env) => Boolean(env.GOOGLE_CLIENT_ID) === Boolean(env.GOOGLE_CLIENT_SECRET),
    { path: ["GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET"] },
  );

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type AuthEnv = z.infer<typeof authEnvSchema>;

function parseEnv<Env>(schema: z.ZodType<Env>, source: NodeJS.ProcessEnv): Env {
  const result = schema.safeParse(source);

  if (!result.success) {
    // Только имена: значения переменных могут содержать секреты.
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Неверные переменные окружения: ${names.join(", ")}. Образец — .env.example`,
    );
  }

  return result.data;
}

export const parseServerEnv = (source: NodeJS.ProcessEnv): ServerEnv =>
  parseEnv(serverEnvSchema, source);

export const parseAuthEnv = (source: NodeJS.ProcessEnv): AuthEnv =>
  parseEnv(authEnvSchema, source);
