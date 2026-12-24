import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { mainNavigation } from "@/config/navigation";

export default function StorefrontLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader items={mainNavigation} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <MobileTabBar items={mainNavigation} />
    </>
  );
}
