"use client";

import { TextField } from "@/components/ui/text-field";
import { authClient } from "../client";
import { openPage, pathAfterLogin } from "../open-page";
import { AuthForm } from "./auth-form";

export function LoginForm() {
  return (
    <AuthForm
      submitLabel="Войти"
      pendingLabel="Входим…"
      onSubmit={async ({ email, password }) => {
        const { error } = await authClient.signIn.email({ email, password });
        if (!error) openPage(pathAfterLogin());
        return error;
      }}
    >
      {({ email }) => (
        <>
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={email}
            required
          />
          <TextField
            label="Пароль"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </>
      )}
    </AuthForm>
  );
}
