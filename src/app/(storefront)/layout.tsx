import { Suspense } from "react";
import { Guide } from "@/components/layout/guide/guide";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import type { NavigationBadges } from "@/components/layout/navigation-links";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import Link from "next/link";
import { CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { headerButtonStyles } from "@/components/ui/header-button";
import { Icon } from "@/components/ui/icon";
import { headerNavigation, mainNavigation } from "@/config/navigation";
import { CartBadge } from "@/modules/cart/components/cart-badge";
import { SearchBox } from "@/modules/catalog/components/search-box";
import { FavoritesBadge } from "@/modules/favorites/components/favorites-badge";
import { NotificationBell } from "@/modules/notifications/components/notification-bell";
import { NewOrdersBadge } from "@/modules/orders/components/new-orders-badge";
import { OverdueOrders } from "@/modules/orders/components/overdue-orders";

const favoritesBadge = (
  <Suspense>
    <FavoritesBadge />
  </Suspense>
);

const badges: NavigationBadges = {
  "/favorites": favoritesBadge,
  "/cart": (
    <Suspense>
      <CartBadge />
    </Suspense>
  ),
  "/seller": (
    <Suspense>
      <NewOrdersBadge />
    </Suspense>
  ),
};

export default function StorefrontLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SkipLink />
      <SiteHeader
        items={headerNavigation}
        badges={badges}
        search={<SearchBox />}
        action={
          <>
            <Guide />
            <Link
              href="/favorites"
              title="Избранное"
              className={`xl:hidden ${headerButtonStyles}`}
            >
              <Icon name="heart" />
              <span className="sr-only">Избранное</span>
              <span className="absolute top-0.5 left-1/2">
                {favoritesBadge}
              </span>
            </Link>
            <NotificationBell />
          </>
        }
      />
      <main id={CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <Suspense>
        <OverdueOrders />
      </Suspense>
      <MobileTabBar items={mainNavigation} badges={badges} />
    </>
  );
}
