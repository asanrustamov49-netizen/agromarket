import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(source: NodeJS.ProcessEnv): ServerEnv {
  const result = serverEnvSchema.safeParse(source);

  if (!result.success) {
    // Только имена: значения переменных могут содержать секреты.
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Неверные переменные окружения: ${names.join(", ")}. Образец — .env.example`,
    );
  }

  return result.data;
}
