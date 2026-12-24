import { createAuthClient } from "better-auth/client";

/** Запросы идут через /api/auth, где действует ограничение попыток. */
export const authClient = createAuthClient();
