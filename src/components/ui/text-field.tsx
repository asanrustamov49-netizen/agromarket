import { useId, type ComponentProps } from "react";
import {
  describeField,
  Field,
  fieldControlStyles,
  type FieldTexts,
} from "./field";

type TextFieldProps = Omit<ComponentProps<"input">, "id" | "className"> &
  FieldTexts & {
    /** Единица справа в поле: «сом», «кг». */
    suffix?: string;
  };

export function TextField({
  label,
  hint,
  error,
  suffix,
  ...props
}: TextFieldProps) {
  const id = useId();
  const texts = { label, hint, error };

  return (
    <Field id={id} {...texts}>
      <div className="relative">
        <input
          {...props}
          {...describeField(id, texts)}
          className={`${fieldControlStyles} ${suffix ? "pr-16" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted">
            {suffix}
          </span>
        )}
      </div>
    </Field>
  );
}
