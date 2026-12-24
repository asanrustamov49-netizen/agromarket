"use client";

import { useState } from "react";
import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import type { Category } from "@/modules/categories/types";
import { submitProduct } from "../actions";
import type { ProductTemplate } from "../types";
import type { Unit } from "../units";
import { OfferFields } from "./offer-fields";
import { PhotoField } from "./photo-field";

type ProductFormProps = {
  /** Без шаблона продавец сам пишет название и выбирает категорию. */
  template?: ProductTemplate;
  suggestedName?: string;
  categories: Category[];
};

const unitChoices: { value: Unit; label: string }[] = [
  { value: "kg", label: "На вес" },
  { value: "pcs", label: "Поштучно" },
];

export function ProductForm({
  template,
  suggestedName,
  categories,
}: ProductFormProps) {
  const { onSubmit, pending, errorOf } = useSaveForm(submitProduct);
  const [unit, setUnit] = useState<Unit>(template?.unit ?? "kg");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [described, setDescribed] = useState(false);
  const nameError = errorOf("name");

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-6 md:grid-cols-2 md:gap-14"
    >
      <PhotoField error={errorOf("photo")} onBusyChange={setPhotoBusy} />
      <div className="flex flex-col gap-5">
        {template ? (
          <>
            <input type="hidden" name="name" value={template.name} />
            <input
              type="hidden"
              name="categorySlug"
              value={template.categorySlug}
            />
            {nameError && (
              <p role="alert" className="text-danger">
                {nameError}
              </p>
            )}
          </>
        ) : (
          <>
            <TextField
              label="Название"
              name="name"
              maxLength={60}
              defaultValue={suggestedName}
              error={nameError}
              required
            />
            <SelectField
              label="Категория"
              name="categorySlug"
              defaultValue=""
              error={errorOf("categorySlug")}
              required
            >
              <option value="" disabled>
                Выберите
              </option>
              {categories.map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </SelectField>
          </>
        )}
        <fieldset>
          <legend className="mb-1.5 font-medium">Как продаёте</legend>
          <div className="grid grid-cols-2 gap-1 rounded-control bg-surface p-1">
            {unitChoices.map(({ value, label }) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-[0.7rem] text-muted transition-colors has-checked:bg-background has-checked:font-medium has-checked:text-foreground has-focus-visible:outline-3 has-focus-visible:outline-primary"
              >
                <input
                  type="radio"
                  name="unit"
                  value={value}
                  checked={unit === value}
                  onChange={() => setUnit(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <OfferFields unit={unit} errorOf={errorOf} />
        {described ? (
          <TextAreaField
            label="Описание"
            name="description"
            hint="Необязательно: сорт, когда собрали, как хранить"
            maxLength={1000}
            error={errorOf("description")}
            autoFocus
          />
        ) : (
          <button
            type="button"
            onClick={() => setDescribed(true)}
            className="min-h-11 self-start font-medium text-primary underline-offset-4 hover:underline"
          >
            Добавить описание
          </button>
        )}
        <Button type="submit" pending={pending || photoBusy}>
          {pending
            ? "Публикуем…"
            : photoBusy
              ? "Готовим фото…"
              : "Опубликовать"}
        </Button>
      </div>
    </form>
  );
}
