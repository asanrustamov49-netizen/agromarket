import { useId, type ComponentProps } from "react";
import {
  describeField,
  Field,
  fieldControlStyles,
  type FieldTexts,
} from "./field";

/** Варианты передаются как `<option>`: на телефоне открывается привычный список. */
type SelectFieldProps = Omit<ComponentProps<"select">, "id" | "className"> &
  FieldTexts;

export function SelectField({ label, hint, error, ...props }: SelectFieldProps) {
  const id = useId();
  const texts = { label, hint, error };

  return (
    <Field id={id} {...texts}>
      <select
        {...props}
        {...describeField(id, texts)}
        className={fieldControlStyles}
      />
    </Field>
  );
}
