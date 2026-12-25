import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "./icon";

type BackLinkProps = {
  href: ComponentProps<typeof Link>["href"];
  children: ReactNode;
};

/** Возврат на уровень выше: стоит над заголовком страницы. */
export function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="-ml-1.5 inline-flex min-h-11 items-center gap-1 font-medium text-primary wrap-anywhere underline-offset-4 hover:underline"
    >
      <Icon name="back" />
      {children}
    </Link>
  );
}
