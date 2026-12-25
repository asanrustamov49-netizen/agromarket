import type { ReactNode } from "react";

type QuestionProps = { title: string; children: ReactNode };

/** Вопрос, ответ на который раскрывается нажатием. */
export function Question({ title, children }: QuestionProps) {
  return (
    <details className="group border-b border-border last:border-b-0">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-control font-medium transition-colors hover:text-primary">
        {title}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5 shrink-0 fill-none stroke-current stroke-[1.7] transition-transform group-open:rotate-45"
        >
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
      </summary>
      <p className="max-w-prose pb-5 text-muted">{children}</p>
    </details>
  );
}
