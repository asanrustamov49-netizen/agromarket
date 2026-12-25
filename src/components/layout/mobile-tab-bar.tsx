import type { NavigationItem } from "@/config/navigation";
import { NavigationLinks, type NavigationBadges } from "./navigation-links";

type MobileTabBarProps = {
  items: readonly NavigationItem[];
  badges?: NavigationBadges;
};

/** Нижнее меню телефона. На широком экране его заменяет меню в шапке. */
export function MobileTabBar({ items, badges }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Нижнее меню"
      data-tour="menu"
      className="sliding sliding-icon sticky bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-border bg-background/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <NavigationLinks
        items={items}
        badges={badges}
        linkClassName="relative flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs text-muted aria-[current=page]:text-primary [&>svg]:box-content [&>svg]:rounded-full [&>svg]:px-3.5 [&>svg]:py-1 [&>svg]:transition-colors aria-[current=page]:[&>svg]:bg-tint active:[&>svg]:bg-surface [&>[data-badge]]:absolute [&>[data-badge]]:top-1.5 [&>[data-badge]]:left-1/2 [&>[data-badge]]:ml-1.5"
      />
    </nav>
  );
}
