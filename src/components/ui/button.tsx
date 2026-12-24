import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "soft" | "outline";

const base =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-control px-6 text-center font-medium transition duration-150 active:scale-[0.98] disabled:bg-surface disabled:text-muted disabled:active:scale-100";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-deep",
  outline:
    "border border-border-strong bg-background text-foreground hover:bg-surface",
  soft: "bg-tint text-primary-deep hover:bg-primary hover:text-white",
};

/** Вид кнопки для ссылок: `<Link className={buttonStyles()}>`. */
export function buttonStyles(variant: ButtonVariant = "primary"): string {
  return `${base} ${variants[variant]}`;
}

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  variant?: ButtonVariant;
  /** Блокирует повторное нажатие, пока действие выполняется. */
  pending?: boolean;
};

export function Button({
  variant = "primary",
  pending = false,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={buttonStyles(variant)}
    />
  );
}
