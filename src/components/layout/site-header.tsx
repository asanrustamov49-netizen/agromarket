import Link from "next/link";
import type { ReactNode } from "react";
import type { NavigationItem } from "@/config/navigation";
import { Logo } from "./logo";
import { NavigationLinks, type NavigationBadges } from "./navigation-links";

type SiteHeaderProps = {
  items: readonly NavigationItem[];
  badges?: NavigationBadges;
  search?: ReactNode;
  /** Справа от меню, видно и на телефоне. */
  action?: ReactNode;
};

/**
 * На телефоне две строки: логотип уезжает при прокрутке, поиск остаётся.
 */
export function SiteHeader({ items, badges, search, action }: SiteHeaderProps) {
  return (
    <header className="sticky -top-12 z-20 border-b border-border bg-background/92 backdrop-blur-xl backdrop-saturate-150 md:top-0">
      <div className="page-width flex items-center gap-x-2 max-md:flex-wrap max-md:pb-2.5 md:min-h-16 md:gap-4 lg:gap-5">
        <Link
          href="/"
          className="flex min-h-12 shrink-0 items-center text-xl max-md:mr-auto"
        >
          <Logo />
        </Link>
        <div className="min-w-0 max-md:order-last max-md:w-full md:flex-1">
          {search}
        </div>
        <nav
          aria-label="Главное меню"
          data-tour="menu"
          className="sliding relative hidden gap-0.5 lg:flex"
        >
          <NavigationLinks
            items={items}
            badges={badges}
            linkClassName="flex min-h-11 items-center gap-2 rounded-control px-3 text-base text-muted hover:text-foreground aria-[current=page]:bg-tint aria-[current=page]:text-primary-deep [&>svg]:hidden xl:[&>svg]:block"
          />
        </nav>
        <div className="flex shrink-0">{action}</div>
      </div>
    </header>
  );
}
