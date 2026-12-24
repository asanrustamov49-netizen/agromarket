const googleFailed = "Войти через Google не получилось. Войдите по email.";

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Неверный email или пароль.",
  INVALID_EMAIL: "Проверьте email: в нём есть ошибка.",
  PASSWORD_TOO_SHORT: "Пароль слишком короткий.",
  PASSWORD_TOO_LONG: "Пароль слишком длинный.",
  EMAIL_NOT_VERIFIED:
    "Почта ещё не подтверждена. Мы отправили новую ссылку — откройте письмо.",
  ACCOUNT_BLOCKED: "Аккаунт заблокирован. Войти в него нельзя.",
  INVALID_TOKEN: "Ссылка уже не действует. Запросите новую.",
  TOKEN_EXPIRED: "Срок ссылки истёк. Запросите новую.",
  GOOGLE_UNAVAILABLE: googleFailed,
  account_not_linked:
    "Эта почта уже зарегистрирована с паролем. Войдите по email.",
};

const fallback = "Не получилось. Проверьте интернет и попробуйте ещё раз.";

export type AuthError = { status?: number; code?: string };

/** Код из адреса страницы: туда возвращает неудачный вход через Google или ссылка из письма. */
export const returnErrorMessage = (code: string): string =>
  messages[code] ?? googleFailed;

export function authErrorMessage({ status, code }: AuthError): string {
  if (status === 429) {
    return "Слишком много попыток. Подождите минуту и попробуйте снова.";
  }
  return (code && messages[code]) || fallback;
}
