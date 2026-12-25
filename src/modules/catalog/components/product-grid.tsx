import type { ReactNode } from "react";

const gridStyles = "grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5";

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
          <div className="aspect-square rounded-photo md:aspect-5/4 bg-surface" />
          <div className="mt-3 h-5 w-3/4 rounded-md bg-surface" />
          <div className="mt-2 h-5 w-1/2 rounded-md bg-surface" />
        </div>
      ))}
    </div>
  );
}
