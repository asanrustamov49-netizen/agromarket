"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/text-field";
import { authClient } from "../client";
import { AuthForm } from "./auth-form";
import { LetterSent } from "./letter-sent";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string>();

  if (sentTo) {
    return (
      <LetterSent>
        Если аккаунт с почтой {sentTo} есть, на неё придёт письмо. Ссылка для
        нового пароля действует один час.
      </LetterSent>
    );
  }

  return (
    <AuthForm
      submitLabel="Получить ссылку"
      pendingLabel="Отправляем…"
      onSubmit={async ({ email }) => {
        const { error } = await authClient.requestPasswordReset({
          email,
          redirectTo: "/reset-password",
        });
        if (!error) setSentTo(email);
        return error;
      }}
    >
      {({ email }) => (
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={email}
          required
        />
      )}
    </AuthForm>
  );
}
