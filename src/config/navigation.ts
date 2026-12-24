import type { IconName } from "@/components/ui/icon";

export type NavigationItem = {
  href: string;
  label: string;
  icon: IconName;
};

/** Сюда попадают только готовые разделы: пункт добавляется вместе со страницей. */
export const mainNavigation: readonly NavigationItem[] = [
  { href: "/", label: "Главная", icon: "home" },
  { href: "/account", label: "Профиль", icon: "account" },
];
