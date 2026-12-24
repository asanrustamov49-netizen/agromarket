"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import type { NavigationItem } from "@/config/navigation";

type NavigationLinksProps = {
  items: readonly NavigationItem[];
  linkClassName: string;
};

function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function NavigationLinks({
  items,
  linkClassName,
}: NavigationLinksProps) {
  const pathname = usePathname();

  return items.map(({ href, label, icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={isCurrent(pathname, href) ? "page" : undefined}
      className={`transition-colors hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary ${linkClassName}`}
    >
      <Icon name={icon} />
      {label}
    </Link>
  ));
}
