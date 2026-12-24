"use client";

import { useEffect, type ReactNode } from "react";

/** Заменяет форму после отправки письма. */
export function LetterSent({ children }: { children: ReactNode }) {
  // Форма выше сообщения: без прокрутки заголовок остаётся под шапкой сайта.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div role="status" className="rounded-photo bg-tint p-5">
      <p className="text-xl font-semibold">Проверьте почту</p>
      <p className="mt-2 text-muted">{children}</p>
    </div>
  );
}
