import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { NavigationItem } from "@/config/navigation";
import { NavigationLinks } from "./navigation-links";

export function SiteHeader({ items }: { items: readonly NavigationItem[] }) {
  return (
    <header className="sticky top-0 z-20 bg-background">
      <div className="page-width flex min-h-16 items-center justify-between gap-6 md:min-h-20">
        <Link
          href="/"
          className="flex min-h-12 items-center text-2xl font-bold tracking-tighter text-primary md:text-[1.7rem]"
        >
          {siteConfig.name}
        </Link>
        {items.length > 0 && (
          <nav aria-label="Главное меню" className="hidden gap-7 md:flex">
            <NavigationLinks
              items={items}
              linkClassName="flex min-h-12 items-center gap-2 text-base"
            />
          </nav>
        )}
      </div>
    </header>
  );
}
