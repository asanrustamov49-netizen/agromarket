import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "accent" | "soft" | "outline" | "quiet";
/** compact — для таблиц и плотных списков. */
type ButtonSize = "regular" | "compact";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control text-center font-medium transition-[color,background-color,border-color,scale] duration-150 active:scale-[0.97] disabled:scale-100 disabled:bg-surface disabled:text-muted";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-deep active:bg-primary-deep active:text-white",
  /** Главная кнопка на синем фоне. */
  accent:
    "bg-accent text-foreground hover:bg-accent-deep active:text-foreground",
  outline:
    "border border-border bg-background text-foreground hover:border-border-strong active:bg-canvas",
  /** Второстепенное действие, которое повторяется в каждой строке. */
  quiet: "text-primary hover:bg-canvas active:bg-tint disabled:bg-transparent",
  soft: "bg-tint text-primary-deep hover:bg-border",
};

const sizes: Record<ButtonSize, string> = {
  regular: "min-h-11 px-5",
  compact: "min-h-11 px-4",
};

/** Вид кнопки для ссылок: `<Link className={buttonStyles()}>`. */
export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "regular",
): string {
  return `${base} ${sizes[size]} ${variants[variant]}`;
}

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Блокирует повторное нажатие, пока действие выполняется. */
  pending?: boolean;
};

export function Button({
  variant = "primary",
  size,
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
      // На телефоне кнопка формы во всю ширину: по ней легко попасть.
      className={`${buttonStyles(variant, size)} ${type === "submit" ? "max-md:w-full" : ""}`}
    />
  );
}
