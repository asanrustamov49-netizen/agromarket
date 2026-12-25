import type { ReactNode } from "react";

type AdminPageProps = {
  title: string;
  /** Одна строка о том, что здесь делают. */
  description?: string;
  children: ReactNode;
};

export function AdminPage({ title, description, children }: AdminPageProps) {
  return (
    <div className="px-4 pt-6 pb-12 md:px-8 lg:px-10 lg:pt-9">
      <h1 className="text-3xl md:text-4xl">{title}</h1>
      {description && (
        <p className="mt-1.5 max-w-3xl text-pretty text-muted">{description}</p>
      )}
      <div className="mt-6 md:mt-8">{children}</div>
    </div>
  );
}

/** Держит место таблицы, пока она загружается. */
export function ListSkeleton() {
  return (
    <div role="status" className="grid gap-px">
      <span className="sr-only">Загружаем список…</span>
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="h-16 rounded-control bg-surface/70" />
      ))}
    </div>
  );
}
