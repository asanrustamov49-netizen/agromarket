import { isGoogleEnabled } from "../server/google";
import { GoogleButton } from "./google-button";

/** Основной способ входа и регистрации. Без ключей Google не показывается. */
export function GoogleSignIn() {
  if (!isGoogleEnabled()) return null;

  return (
    <>
      <GoogleButton />
      <p className="text-center text-muted">или по email</p>
    </>
  );
}
