import { useId, type ComponentProps } from "react";

type TextFieldProps = Omit<ComponentProps<"input">, "id" | "className"> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ label, hint, error, ...props }: TextFieldProps) {
  const id = useId();
  const message = error ?? hint;
  const messageId = `${id}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className="min-h-13 w-full rounded-control border border-border-strong bg-background px-4 placeholder:text-muted aria-invalid:border-2 aria-invalid:border-danger disabled:bg-surface disabled:text-muted"
      />
      {message && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={`text-base ${error ? "text-danger" : "text-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
