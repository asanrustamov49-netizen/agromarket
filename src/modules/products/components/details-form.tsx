"use client";

import { useState } from "react";
import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import { submitDetails } from "../actions";
import type { OwnProduct } from "../types";
import { toInput, units } from "../units";
import { photoUrl } from "../photo-url";
import { PhotoField } from "./photo-field";

export function DetailsForm({ product }: { product: OwnProduct }) {
  const { formProps, pending, errorOf } = useSaveForm(
    submitDetails.bind(null, product.id),
  );
  const [photoBusy, setPhotoBusy] = useState(false);

  return (
    <form
      {...formProps}
      noValidate
      className="grid gap-6 md:grid-cols-2 md:gap-14"
    >
      <PhotoField
        currentUrl={photoUrl(product.photoKey)}
        error={errorOf("photo")}
        onBusyChange={setPhotoBusy}
      />
      <div className="flex flex-col gap-5">
        <TextField
          label="Название"
          name="name"
          maxLength={60}
          defaultValue={product.name}
          error={errorOf("name")}
          required
        />
        <TextAreaField
          label="Описание"
          name="description"
          hint="Необязательно: сорт, когда собрали, как хранить"
          maxLength={1000}
          defaultValue={product.description ?? ""}
          error={errorOf("description")}
        />
        <TextField
          label="Минимальный заказ"
          name="minOrder"
          hint="Оставьте пустым, если продаёте любое количество"
          inputMode="decimal"
          autoComplete="off"
          suffix={units[product.unit].label}
          defaultValue={product.minOrder ? toInput(product.minOrder) : ""}
          error={errorOf("minOrder")}
        />
        <Button type="submit" pending={pending || photoBusy}>
          {pending ? "Сохраняем…" : photoBusy ? "Готовим фото…" : "Сохранить"}
        </Button>
      </div>
    </form>
  );
}
