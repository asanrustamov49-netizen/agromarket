import Link from "next/link";
import { isEmailLoginEnabled } from "../server/email-login";
import { isGoogleEnabled } from "../server/google";
import { GoogleButton } from "./google-button";

/** Основной способ входа и регистрации. Без ключей Google не показывается. */
export function GoogleSignIn() {
  if (!isGoogleEnabled()) return null;

  return (
    <>
      <GoogleButton />
      <p className="-mt-3 text-center text-sm text-muted">
        <Link
          href="/privacy"
          className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-primary"
        >
          Какие данные мы получим от Google
        </Link>
      </p>
      <p className="-mt-3 text-center text-muted">
        {isEmailLoginEnabled()
          ? "или по email"
          : "Отдельная регистрация не нужна: аккаунт появится при первом входе."}
      </p>
    </>
  );
}
