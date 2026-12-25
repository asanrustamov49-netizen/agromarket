import type { ReactNode } from "react";

export type FieldTexts = { label: string; hint?: string; error?: string };

/** Связывает поле с подписью и сообщением для программ чтения с экрана. */
export const describeField = (id: string, { hint, error }: FieldTexts) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": (error ?? hint) ? `${id}-message` : undefined,
});

export const fieldControlStyles =
  "min-h-12 w-full rounded-control border border-border-strong bg-background px-4 transition-colors hover:border-primary placeholder:text-muted aria-invalid:border-2 aria-invalid:border-danger disabled:bg-surface disabled:text-muted";

type FieldProps = FieldTexts & { id: string; children: ReactNode };

export function Field({ id, label, hint, error, children }: FieldProps) {
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {message && (
        <p
          id={`${id}-message`}
          role={error ? "alert" : undefined}
          className={`text-base ${error ? "text-danger" : "text-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
