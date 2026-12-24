"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/ui/icon";
import type { NavigationItem } from "@/config/navigation";

type NavigationLinksProps = {
  items: readonly NavigationItem[];
  linkClassName: string;
};

function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

/** Адрес динамической страницы известен только при запросе: до него меню без подсветки. */
export function NavigationLinks(props: NavigationLinksProps) {
  return (
    <Suspense fallback={<LinkList {...props} />}>
      <HighlightedLinks {...props} />
    </Suspense>
  );
}

function HighlightedLinks(props: NavigationLinksProps) {
  return <LinkList {...props} pathname={usePathname()} />;
}

function LinkList({
  items,
  linkClassName,
  pathname,
}: NavigationLinksProps & { pathname?: string }) {
  return items.map(({ href, label, icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={
        pathname && isCurrent(pathname, href) ? "page" : undefined
      }
      className={`transition-colors hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary ${linkClassName}`}
    >
      <Icon name={icon} />
      {label}
    </Link>
  ));
}
