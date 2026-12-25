"use client";

import { useId, type ReactNode } from "react";

type TipProps = {
  /** О чём подсказка, для программ чтения с экрана. */
  label: string;
  children: ReactNode;
};

/**
 * Кружок «?» с пояснением: открывается наведением, нажатием и с клавиатуры.
 * Пояснение прижато к правому краю родителя с `relative`, чтобы не выйти за экран.
 */
export function Tip({ label, children }: TipProps) {
  const id = useId();

  return (
    <span className="group/tip inline-flex align-middle">
      <button
        type="button"
        aria-label={`Пояснение: ${label}`}
        aria-describedby={id}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.blur();
        }}
        className="-my-3 grid size-11 place-items-center rounded-full"
      >
        <span
          aria-hidden="true"
          className="grid size-6 place-items-center rounded-full bg-tint text-sm font-semibold text-primary-deep transition-colors group-focus-within/tip:bg-primary group-focus-within/tip:text-white group-hover/tip:bg-primary group-hover/tip:text-white"
        >
          ?
        </span>
      </button>
      <span
        id={id}
        role="tooltip"
        className="tip-bubble pointer-events-none invisible absolute right-0 bottom-[calc(100%+0.5rem)] z-30 w-60 rounded-control bg-primary-deep px-4 py-3 text-left text-base font-normal text-white opacity-0 group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100"
      >
        {children}
      </span>
    </span>
  );
}
