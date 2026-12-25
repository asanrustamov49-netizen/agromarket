"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "./icon";
import { Sheet } from "./sheet";

type MoreMenuProps = {
  /** О ком или о чём действия: заголовок открытого меню. */
  title: string;
  children: ReactNode;
};

/** Три точки: на узком экране действия строки прячутся сюда. */
export function MoreMenu({ title, children }: MoreMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={`Действия: ${title}`}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="grid size-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-canvas active:bg-tint active:text-primary-deep"
      >
        <Icon name="more" />
      </button>
      {isOpen && (
        <Sheet title={title} onClose={() => setIsOpen(false)}>
          <div className="grid gap-2.5 text-left [&_button]:w-full">
            {children}
          </div>
        </Sheet>
      )}
    </>
  );
}
