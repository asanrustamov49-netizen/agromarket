"use client";

import { fieldControlStyles } from "@/components/ui/field";
import { toInput, units, type Unit } from "@/modules/products/units";

type QuantityInputProps = {
  label: string;
  unit: Unit;
  min: string;
  max: string;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
  /** Число выбрано: нажата кнопка или закончен ввод. */
  onCommit?: (value: string) => void;
};

const stepButton =
  "grid size-13 shrink-0 place-items-center rounded-control bg-tint text-2xl text-primary-deep transition-colors hover:bg-primary hover:text-white disabled:bg-surface disabled:text-muted";

export function QuantityInput({
  label,
  unit,
  min,
  max,
  value,
  invalid,
  onChange,
  onCommit,
}: QuantityInputProps) {
  const { step, label: unitLabel } = units[unit];
  const amount = Number(value.replace(/\s/g, "").replace(",", ".")) || 0;

  function move(by: number) {
    const next = Math.min(Math.max(amount + by, Number(min)), Number(max));
    const text = toInput(String(next));
    onChange(text);
    onCommit?.(text);
  }

  return (
    <div className="flex min-w-0 gap-2">
      <button
        type="button"
        aria-label={`Меньше: ${label}`}
        disabled={amount <= Number(min)}
        onClick={() => move(-step)}
        className={stepButton}
      >
        −
      </button>
      <div className="relative w-28 min-w-0">
        <input
          name="quantity"
          aria-label={`Количество: ${label}`}
          aria-invalid={invalid || undefined}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => onCommit?.(value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onCommit?.(value);
          }}
          className={`${fieldControlStyles} pr-10`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
          {unitLabel}
        </span>
      </div>
      <button
        type="button"
        aria-label={`Больше: ${label}`}
        disabled={amount >= Number(max)}
        onClick={() => move(step)}
        className={stepButton}
      >
        +
      </button>
    </div>
  );
}
