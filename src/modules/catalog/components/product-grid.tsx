import type { ReactNode } from "react";

const gridStyles =
  "grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-4 md:gap-x-6 md:gap-y-11";

export function ProductGrid({ children }: { children: ReactNode }) {
  return <div className={gridStyles}>{children}</div>;
}

/** Повторяет размеры карточек, чтобы страница не прыгала после загрузки. */
export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" className={gridStyles}>
      <span className="sr-only">Загружаем товары</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="animate-pulse">
          <div className="aspect-square rounded-photo bg-surface" />
          <div className="mt-4 h-6 w-1/2 rounded-md bg-surface" />
          <div className="mt-2 h-5 w-3/4 rounded-md bg-surface" />
          <div className="mt-2 mb-3 h-5 w-2/3 rounded-md bg-surface" />
          <div className="h-13 rounded-control bg-surface" />
        </div>
      ))}
    </div>
  );
}
