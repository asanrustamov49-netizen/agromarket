"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/text-field";
import { authClient } from "../client";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../password-policy";
import { AuthForm } from "./auth-form";
import { LetterSent } from "./letter-sent";

export function RegisterForm() {
  const [sentTo, setSentTo] = useState<string>();

  if (sentTo) {
    return (
      <LetterSent>
        Отправили ссылку на {sentTo}. Откройте её в течение часа, чтобы закончить
        регистрацию. Если письма нет, загляните в «Спам». Уже регистрировались с
        этой почтой? Просто войдите.
      </LetterSent>
    );
  }

  return (
    <AuthForm
      submitLabel="Создать аккаунт"
      pendingLabel="Создаём…"
      onSubmit={async ({ name, email, password }) => {
        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
        });
        if (!error) setSentTo(email);
        return error;
      }}
    >
      {({ name, email }) => (
        <>
          <TextField
            label="Имя"
            name="name"
            autoComplete="name"
            maxLength={100}
            defaultValue={name}
            required
          />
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
            autoComplete="new-password"
            hint={`Не короче ${MIN_PASSWORD_LENGTH} символов`}
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
            required
          />
        </>
      )}
    </AuthForm>
  );
}
