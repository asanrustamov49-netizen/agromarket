export const CONTENT_ID = "content";

/** Первая остановка клавиши Tab: позволяет не проходить всё меню на каждой странице. */
export function SkipLink() {
  return (
    <a
      href={`#${CONTENT_ID}`}
      className="fixed top-2 left-2 z-50 flex min-h-11 items-center rounded-control bg-primary px-4 font-medium text-white not-focus:sr-only"
    >
      К содержимому
    </a>
  );
}
