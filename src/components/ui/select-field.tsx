import { useId, type ComponentProps } from "react";
import {
  describeField,
  Field,
  fieldControlStyles,
  type FieldTexts,
} from "./field";

/**
 * Свой вид списка задан в globals.css поверх обычного `<select>`: клавиатура и
 * программы чтения работают сами, а старый браузер покажет привычный список.
 */
type SelectFieldProps = Omit<ComponentProps<"select">, "id" | "className"> &
  FieldTexts;

export function SelectField({
  label,
  hint,
  error,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const texts = { label, hint, error };

  return (
    <Field id={id} {...texts}>
      <select
        {...props}
        {...describeField(id, texts)}
        className={`${fieldControlStyles} select-control text-ellipsis`}
      />
    </Field>
  );
}
