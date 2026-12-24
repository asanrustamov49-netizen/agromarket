import "server-only";

/** Без ключей Google кнопка не показывается. */
export const isGoogleEnabled = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
