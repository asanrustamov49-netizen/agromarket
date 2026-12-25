import type { ReactNode } from "react";

type StatusMessageProps = {
  title: string;
  description: string;
  /** Что человек может сделать дальше. */
  action: ReactNode;
  headingLevel?: "h1" | "h2";
};

/** Пустой список, ошибка или ненайденная страница. */
export function StatusMessage({
  title,
  description,
  action,
  headingLevel: Heading = "h2",
}: StatusMessageProps) {
  return (
    <div className="panel my-6 flex max-w-xl flex-col items-start gap-3 p-6 md:p-8">
      <Heading className="text-3xl">{title}</Heading>
      <p className="mb-3 text-muted">{description}</p>
      {action}
    </div>
  );
}
