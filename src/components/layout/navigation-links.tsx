"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { NavigationItem } from "@/config/navigation";

/** Числа рядом с пунктами меню, по адресу пункта. */
export type NavigationBadges = Partial<Record<string, ReactNode>>;

type NavigationLinksProps = {
  items: readonly NavigationItem[];
  badges?: NavigationBadges;
  linkClassName: string;
};

function isCurrent(
  pathname: string,
  { href, exact = href === "/" }: NavigationItem,
): boolean {
  return pathname === href || (!exact && pathname.startsWith(`${href}/`));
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
  badges,
  linkClassName,
  pathname,
}: NavigationLinksProps & { pathname?: string }) {
  return items.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={pathname && isCurrent(pathname, item) ? "page" : undefined}
      className={`font-medium transition-colors ${linkClassName} ${item.isWideOnly ? "max-xl:hidden" : ""}`}
    >
      <Icon name={item.icon} />
      {item.label}
      {badges?.[item.href] && <span data-badge="">{badges[item.href]}</span>}
    </Link>
  ));
}
