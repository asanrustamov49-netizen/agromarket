"use client";

import { AuthForm } from "./auth-form";
import { authClient } from "../client";

export function GoogleButton() {
  return (
    <AuthForm
      submitLabel="Войти через Google"
      pendingLabel="Открываем Google…"
      onSubmit={async () => {
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL: "/account",
          errorCallbackURL: "/login",
        });
        return error && { ...error, code: "GOOGLE_UNAVAILABLE" };
      }}
    >
      {() => null}
    </AuthForm>
  );
}
