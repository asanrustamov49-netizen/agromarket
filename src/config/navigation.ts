import type { IconName } from "@/components/ui/icon";

export type NavigationItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Подсвечивать только на самой странице, а не на вложенных. */
  exact?: boolean;
  /** Помещается только в шапку широкого экрана. */
  isWideOnly?: boolean;
};

/** Сюда попадают только готовые разделы: пункт добавляется вместе со страницей. */
export const mainNavigation: readonly NavigationItem[] = [
  { href: "/", label: "Главная", icon: "home" },
  { href: "/catalog", label: "Каталог", icon: "catalog" },
  { href: "/cart", label: "Корзина", icon: "cart" },
  { href: "/seller", label: "Продать", icon: "shop" },
  { href: "/account", label: "Профиль", icon: "account" },
];

const favorites: NavigationItem = {
  href: "/favorites",
  label: "Избранное",
  icon: "heart",
  isWideOnly: true,
};

/** В шапке есть место для избранного; на узком экране это сердце у колокольчика. */
export const headerNavigation: readonly NavigationItem[] =
  mainNavigation.flatMap((item) =>
    item.href === "/cart" ? [item, favorites] : [item],
  );

export const adminNavigation: readonly NavigationItem[] = [
  { href: "/admin", label: "Обзор", icon: "catalog", exact: true },
  { href: "/admin/people", label: "Люди", icon: "account" },
  { href: "/admin/orders", label: "Заказы", icon: "orders" },
  { href: "/admin/featured", label: "Витрина", icon: "star" },
  { href: "/admin/journal", label: "Журнал", icon: "journal" },
];
