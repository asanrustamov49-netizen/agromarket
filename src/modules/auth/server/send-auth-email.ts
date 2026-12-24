import "server-only";

type AuthEmail = { to: string; subject: string; url: string };

/** Пока нет домена и ключа Resend, ссылка из письма печатается в терминале разработчика. */
export async function sendAuthEmail({ to, subject, url }: AuthEmail) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Отправка писем не настроена: нужен домен и ключ Resend");
  }
  console.info(`\nПисьмо для ${to}: ${subject}\n${url}\n`);
}
