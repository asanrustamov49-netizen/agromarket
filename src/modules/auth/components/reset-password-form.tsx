"use client";

import { TextField } from "@/components/ui/text-field";
import { authClient } from "../client";
import { openPage } from "../open-page";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../password-policy";
import { AuthForm } from "./auth-form";

export function ResetPasswordForm({ token }: { token: string }) {
  return (
    <AuthForm
      submitLabel="Сохранить пароль"
      pendingLabel="Сохраняем…"
      onSubmit={async ({ password }) => {
        const { error } = await authClient.resetPassword({
          newPassword: password,
          token,
        });
        if (!error) openPage("/login?reset=1");
        return error;
      }}
    >
      {() => (
        <TextField
          label="Новый пароль"
          name="password"
          type="password"
          autoComplete="new-password"
          hint={`Не короче ${MIN_PASSWORD_LENGTH} символов`}
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={MAX_PASSWORD_LENGTH}
          required
        />
      )}
    </AuthForm>
  );
}
