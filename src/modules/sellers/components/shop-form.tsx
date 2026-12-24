"use client";

import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import type { Region } from "@/modules/users/types";
import { submitShop } from "../actions";
import type { Shop } from "../schemas";

type ShopFormProps = { regions: Region[]; shop?: Shop; needsPhone: boolean };

export function ShopForm({ regions, shop, needsPhone }: ShopFormProps) {
  const { onSubmit, pending, saved, errorOf } = useSaveForm(submitShop);
  const submitLabel = shop ? "Сохранить" : "Открыть магазин";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <TextField
        label="Название магазина"
        name="name"
        placeholder="Например, Сад Айгуль"
        minLength={2}
        maxLength={60}
        defaultValue={shop?.name}
        error={errorOf("name")}
        required
      />
      <SelectField
        label="Где вы находитесь"
        name="regionCode"
        defaultValue={shop?.regionCode ?? ""}
        error={errorOf("regionCode")}
        required
      >
        <option value="" disabled>
          Выберите
        </option>
        {regions.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </SelectField>
      {needsPhone && (
        <TextField
          label="Телефон"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="0555 123 456"
          error={errorOf("phone")}
          required
        />
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" pending={pending}>
          {pending ? "Сохраняем…" : submitLabel}
        </Button>
        <p role="status" className="text-muted">
          {saved && !pending && "Сохранено"}
        </p>
      </div>
    </form>
  );
}
