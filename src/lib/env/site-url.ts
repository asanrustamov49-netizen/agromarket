import "server-only";

/** Адрес сайта для ссылок в поиске и соцсетях. Не секрет, поэтому сборка обходится без него. */
export const siteUrl = new URL(
  process.env.BETTER_AUTH_URL || "http://localhost:3000",
);
