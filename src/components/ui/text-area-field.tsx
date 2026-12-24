import { useId, type ComponentProps } from "react";
import {
  describeField,
  Field,
  fieldControlStyles,
  type FieldTexts,
} from "./field";

type TextAreaFieldProps = Omit<ComponentProps<"textarea">, "id" | "className"> &
  FieldTexts;

export function TextAreaField({
  label,
  hint,
  error,
  ...props
}: TextAreaFieldProps) {
  const id = useId();
  const texts = { label, hint, error };

  return (
    <Field id={id} {...texts}>
      <textarea
        rows={4}
        {...props}
        {...describeField(id, texts)}
        className={`${fieldControlStyles} py-3`}
      />
    </Field>
  );
}
