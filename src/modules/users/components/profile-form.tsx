"use client";

import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { saveProfile } from "../actions";

type ProfileFormProps = { name: string; email: string; phone: string };

export function ProfileForm({ name, email, phone }: ProfileFormProps) {
  const { onSubmit, pending, saved, errorOf } = useSaveForm(saveProfile);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <TextField
        label="Имя"
        name="name"
        autoComplete="name"
        maxLength={100}
        defaultValue={name}
        error={errorOf("name")}
        required
      />
      <TextField
        label="Телефон"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="0555 123 456"
        defaultValue={phone}
        error={errorOf("phone")}
      />
      <TextField label="Email" type="email" value={email} disabled />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" pending={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </Button>
        <p role="status" className="text-muted">
          {saved && !pending && "Сохранено"}
        </p>
      </div>
    </form>
  );
}
