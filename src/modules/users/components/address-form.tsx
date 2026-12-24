"use client";

import Link from "next/link";
import { useState } from "react";
import { useSaveForm } from "@/components/shared/use-save-form";
import { Button, buttonStyles } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { saveAddress } from "../actions";
import type { Address, Region } from "../types";

type AddressFormProps = { regions: Region[]; address?: Address };

export function AddressForm({ regions, address }: AddressFormProps) {
  const { onSubmit, pending, errorOf } = useSaveForm(
    saveAddress.bind(null, address?.id ?? null),
  );
  const [regionCode, setRegionCode] = useState(address?.regionCode ?? "");
  const region = regions.find(({ code }) => code === regionCode);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <SelectField
        label="Область или город"
        name="regionCode"
        value={regionCode}
        onChange={(event) => setRegionCode(event.target.value)}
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
      {region && !region.isCity && (
        <TextField
          label="Город или село"
          name="locality"
          maxLength={100}
          defaultValue={address?.locality ?? ""}
          error={errorOf("locality")}
          required
        />
      )}
      <TextField
        label="Улица и дом"
        name="street"
        autoComplete="street-address"
        maxLength={200}
        defaultValue={address?.street}
        error={errorOf("street")}
        required
      />
      <TextField
        label="Как найти"
        name="instructions"
        hint="Необязательно: подъезд, ориентир, цвет ворот"
        maxLength={500}
        defaultValue={address?.instructions ?? ""}
        error={errorOf("instructions")}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={pending}>
          {pending ? "Сохраняем…" : "Сохранить адрес"}
        </Button>
        <Link href="/account" className={buttonStyles("soft")}>
          Отмена
        </Link>
      </div>
    </form>
  );
}
