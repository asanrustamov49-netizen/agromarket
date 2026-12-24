import type { NavigationItem } from "@/config/navigation";
import { NavigationLinks } from "./navigation-links";

/** Нижнее меню телефона. На широком экране его заменяет меню в шапке. */
export function MobileTabBar({ items }: { items: readonly NavigationItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Нижнее меню"
      className="sticky bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <NavigationLinks
        items={items}
        linkClassName="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm text-muted"
      />
    </nav>
  );
}
