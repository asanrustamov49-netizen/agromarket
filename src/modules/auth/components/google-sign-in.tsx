import { isEmailLoginEnabled } from "../server/email-login";
import { isGoogleEnabled } from "../server/google";
import { GoogleButton } from "./google-button";

/** Основной способ входа и регистрации. Без ключей Google не показывается. */
export function GoogleSignIn() {
  if (!isGoogleEnabled()) return null;

  return (
    <>
      <GoogleButton />
      <p className="text-center text-muted">
        {isEmailLoginEnabled()
          ? "или по email"
          : "Отдельная регистрация не нужна: аккаунт появится при первом входе."}
      </p>
    </>
  );
}
