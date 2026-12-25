import type { ReactNode } from "react";

type TabButtonsProps<Value extends string> = {
  label: string;
  value: Value;
  items: { value: Value; label: ReactNode; className?: string }[];
  onChange: (value: Value) => void;
};

/** Переключатель внутри окна. Для выбора в адресе страницы есть `TabLinks`. */
export function TabButtons<Value extends string>({
  label,
  value,
  items,
  onChange,
}: TabButtonsProps<Value>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="sliding sliding-tabs relative flex gap-1 rounded-control bg-surface p-1"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={item.value === value}
          onClick={() => onChange(item.value)}
          className={`min-h-10 flex-1 rounded-lg px-2 text-base whitespace-nowrap text-muted transition-colors hover:text-foreground aria-selected:bg-background aria-selected:text-foreground sm:px-3 ${item.className ?? ""}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
