import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "./logo";

const groups = [
  {
    title: "Покупателям",
    links: [
      { href: "/catalog", label: "Каталог" },
      { href: "/favorites", label: "Избранное" },
      { href: "/orders", label: "Мои заказы" },
    ],
  },
  {
    title: "Продавцам",
    links: [
      { href: "/seller", label: "Мой магазин" },
      { href: "/seller/orders", label: "Заказы покупателей" },
    ],
  },
];

/** Подвал тихий: светлый фон, ссылки и одна строка о проекте. */
export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-border bg-background md:mt-16">
      <div className="page-width grid grid-cols-2 gap-x-6 gap-y-3 py-5 md:grid-cols-[1fr_auto_auto] md:gap-x-16 md:py-10">
        <div className="max-md:col-span-2">
          <Link href="/" className="inline-flex min-h-11 items-center text-xl">
            <Logo />
          </Link>
          <p className="mt-1 max-w-sm text-base text-muted max-md:hidden">
            {siteConfig.description}
          </p>
        </div>
        {groups.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="flex min-h-11 items-center text-base text-muted">
              {title}
            </p>
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="flex min-h-11 items-center transition-colors hover:text-primary md:min-h-9"
              >
                {label}
              </Link>
            ))}
          </nav>
        ))}
        <div className="col-span-full flex flex-wrap items-center justify-between gap-x-6 border-t border-border pt-2 text-sm text-muted">
          <p>Учебный проект: магазины и товары показаны для примера.</p>
          <Link
            href="/privacy"
            className="flex min-h-11 items-center transition-colors hover:text-primary"
          >
            Конфиденциальность
          </Link>
        </div>
      </div>
    </footer>
  );
}
