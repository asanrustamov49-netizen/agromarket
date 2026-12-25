import "server-only";

/**
 * Вход по почте требует писем, а отправлять их с Vercel пока нечем: нужен домен
 * и ключ Resend. Там остаётся Google, на своём компьютере письмо печатается в терминал.
 */
export const isEmailLoginEnabled = (): boolean => !process.env.VERCEL;
