import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import {
  NavigationLinks,
  type NavigationBadges,
} from "@/components/layout/navigation-links";
import { CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { adminNavigation } from "@/config/navigation";
import { CasesBadge } from "@/modules/admin/components/cases-badge";
import { requireAdmin } from "@/modules/auth/server/current-user";

export const metadata: Metadata = {
  title: "Управление",
  robots: { index: false },
};

const badges: NavigationBadges = {
  "/admin": (
    <Suspense>
      <CasesBadge />
    </Suspense>
  ),
};

/** Посторонний не увидит даже меню: оно появляется после проверки роли. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  const { name } = await requireAdmin();
  const siteLink =
    "flex min-h-11 items-center font-medium underline-offset-4 hover:underline";

  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <SkipLink />
      <aside className="on-primary flex items-center justify-between bg-primary-deep px-4 py-2 text-white md:px-8 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:px-4 lg:py-6">
        <Link
          href="/admin"
          className="flex min-h-11 items-center text-xl lg:px-3"
        >
          <Logo tone="light" />
        </Link>
        <nav
          aria-label="Разделы управления"
          className="sliding relative mt-7 hidden gap-1 lg:grid"
        >
          <NavigationLinks
            items={adminNavigation}
            badges={badges}
            linkClassName="flex min-h-11 items-center gap-3 rounded-control px-3.5 hover:bg-white/8 aria-[current=page]:bg-white/14 [&>[data-badge]]:ml-auto"
          />
        </nav>
        <div className="lg:mt-auto lg:border-t lg:border-white/25 lg:px-3 lg:pt-4">
          <p className="hidden font-medium wrap-anywhere lg:block">{name}</p>
          <p className="hidden text-base lg:block">Администратор</p>
          <Link href="/" className={siteLink}>
            На сайт
          </Link>
        </div>
      </aside>
      <main
        id={CONTENT_ID}
        tabIndex={-1}
        className="min-w-0 flex-1 outline-none"
      >
        {children}
      </main>
      <MobileTabBar items={adminNavigation} badges={badges} />
    </div>
  );
}
