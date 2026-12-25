import type { ReactNode } from "react";

const tones = {
  good: "text-primary before:bg-primary",
  bad: "text-danger before:bg-danger",
  waiting:
    "text-foreground before:border-2 before:border-primary before:bg-background",
  quiet: "text-muted before:bg-border-strong",
} as const;

export type StatusTone = keyof typeof tones;

/** Состояние строки. Смысл несёт текст, точка лишь помогает найти глазами. */
export function StatusTag({
  tone,
  children,
}: {
  tone: StatusTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-baseline gap-2 font-medium before:size-2 before:shrink-0 before:rounded-full ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
