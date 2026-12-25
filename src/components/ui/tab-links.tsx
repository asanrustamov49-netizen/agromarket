import Link from "next/link";

type TabLinksProps = {
  label: string;
  items: { href: string; label: string; current: boolean }[];
};

/** Переключатель списков. Выбор хранится в адресе. */
export function TabLinks({ label, items }: TabLinksProps) {
  return (
    <nav
      aria-label={label}
      className="sliding sliding-tabs relative flex gap-1 rounded-control bg-surface p-1"
    >
      {items.map(({ href, label, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : undefined}
          className="flex min-h-10 items-center rounded-lg px-2 text-muted min-[360px]:px-3 sm:px-4 transition-colors hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:text-foreground"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
