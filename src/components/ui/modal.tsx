"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";

type ModalProps = {
  label: string;
  /** Вызывается, когда окно уже плавно исчезло. */
  onClose: () => void;
  /** Окно только что показано: можно запустить своё движение. */
  onOpen?: (dialog: HTMLDialogElement) => void;
  /** Нажатие мимо окна закрывает его. */
  closeOnOutside?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Окно поверх страницы. Родитель показывает его условием, закрывают Esc, нажатие
 * мимо, переход по ссылке внутри и любая кнопка с `data-close`.
 */
export function Modal({
  label,
  onClose,
  onOpen,
  closeOnOutside = true,
  className = "",
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  const handleOpen = useEffectEvent((dialog: HTMLDialogElement) =>
    onOpen?.(dialog),
  );

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    handleOpen(dialog);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${className}`}
      onClick={(event) => {
        const target = event.target as Element;
        const isOutside = target === event.currentTarget;
        if (
          isOutside ? closeOnOutside : target.closest("a[href], [data-close]")
        ) {
          event.currentTarget.close();
        }
      }}
      onClose={async (event) => {
        const running = event.currentTarget.getAnimations();
        await Promise.allSettled(running.map(({ finished }) => finished));
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
