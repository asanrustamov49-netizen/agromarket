import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { formatCount } from "@/lib/format/plural";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import {
  requireUser,
  type CurrentUser,
} from "@/modules/auth/server/current-user";
import { countCart } from "@/modules/cart/server/cart";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { countFavorites } from "@/modules/favorites/server/favorites";
import { OrderCard } from "@/modules/orders/components/order-cards";
import {
  countActiveOrders,
  listOrders,
  type CustomerOrder,
} from "@/modules/orders/server/orders";
import { findShop } from "@/modules/sellers/server/shop";
import { ProfileForm } from "@/modules/users/components/profile-form";
import { initials } from "@/modules/users/initials";
import { formatPhone } from "@/modules/users/phone";
import { getPhone } from "@/modules/users/server/profile";

export const metadata: Metadata = { title: "Профиль" };

export default function AccountPage() {
  return (
    <div className="page-width pt-4 pb-8 md:pt-6">
      <Suspense fallback={<AccountSkeleton />}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const user = await requireUser();
  // Список заказов сначала отменяет просроченные, поэтому счёт идёт после него.
  const orders = await listOrders(user.id, 2);
  const phone = await getPhone(user.id);

  return (
    <>
      <Person user={user} />
      <Sections userId={user.id} />
      <div className="mt-8 grid gap-8 md:mt-10 lg:grid-cols-[3fr_2fr] lg:gap-6">
        <LastOrders orders={orders} />
        <section data-tour="profile">
          <h2 className="mb-3 flex min-h-11 items-center text-2xl">
            Личные данные
          </h2>
          <div className="panel p-5 md:p-6">
            <ProfileForm
              name={user.name}
              email={user.email}
              phone={phone ? formatPhone(phone) : ""}
            />
          </div>
        </section>
      </div>
      {orders.length === 0 && <ProductShelf title="С чего начать" />}
    </>
  );
}

function Person({ user: { name, email, role } }: { user: CurrentUser }) {
  return (
    <section className="panel flex flex-wrap items-center gap-x-5 gap-y-4 p-4 md:p-6">
      <span
        aria-hidden="true"
        className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-2xl font-medium text-white md:size-18"
      >
        {initials(name) || <Icon name="account" />}
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl wrap-anywhere md:text-4xl">
          {name || "Ваш профиль"}
        </h1>
        <p className="mt-0.5 text-muted wrap-anywhere">{email}</p>
      </div>
      <div className="flex flex-wrap gap-2.5 max-md:w-full max-md:*:flex-auto max-md:[&_button]:w-full">
        {role === "admin" && (
          <Link href="/admin" className={buttonStyles("outline")}>
            <Icon name="journal" />
            Управление сайтом
          </Link>
        )}
        <SignOutButton />
      </div>
    </section>
  );
}

const goods = ["товар", "товара", "товаров"] as const;

async function Sections({ userId }: { userId: string }) {
  const [active, favorites, cart, shop] = await Promise.all([
    countActiveOrders(userId),
    countFavorites(userId),
    countCart(userId),
    findShop(userId),
  ]);
  const sections: {
    href: string;
    icon: IconName;
    title: string;
    note: string;
    tour?: string;
  }[] = [
    {
      href: "/orders",
      icon: "orders",
      title: "Заказы",
      note: active > 0 ? `${active} в работе` : "История покупок",
    },
    {
      href: "/favorites",
      icon: "heart",
      title: "Избранное",
      note: favorites > 0 ? formatCount(favorites, goods) : "Пока пусто",
      tour: "favorites",
    },
    {
      href: "/cart",
      icon: "cart",
      title: "Корзина",
      note: cart > 0 ? formatCount(cart, goods) : "Пока пусто",
    },
    {
      href: "/seller",
      icon: "shop",
      title: "Мой магазин",
      note: shop?.name ?? "Открыть и продавать",
    },
  ];

  return (
    <nav
      aria-label="Разделы профиля"
      className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:grid-cols-4 md:gap-4"
    >
      {sections.map(({ href, icon, title, note, tour }) => (
        <Link
          key={href}
          href={href}
          data-tour={tour}
          className="panel flex gap-3 p-4 transition-colors hover:border-border-strong max-md:flex-col md:items-center md:p-5"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-tint text-primary">
            <Icon name={icon} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block font-medium">{title}</span>
            <span className="block truncate text-base text-muted">{note}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}

function LastOrders({ orders }: { orders: CustomerOrder[] }) {
  return (
    <section data-tour="my-orders">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="flex min-h-11 items-center text-2xl">
          Последние заказы
        </h2>
        {orders.length > 0 && (
          <Link
            href="/orders"
            className="flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
          >
            Все заказы
          </Link>
        )}
      </div>
      {orders.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <div className="panel flex flex-col items-start gap-4 p-5 md:p-6">
          <p className="text-muted">
            Здесь появятся ваши покупки и ответы продавцов.
          </p>
          <Link href="/catalog" className={buttonStyles()}>
            Выбрать продукты
          </Link>
        </div>
      )}
    </section>
  );
}

function AccountSkeleton() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Загружаем профиль</span>
      <div className="h-24 rounded-photo bg-surface md:h-30" />
      <div className="mt-3 h-48 rounded-photo bg-surface md:mt-4 md:h-20" />
      <div className="mt-10 h-80 rounded-photo bg-surface" />
    </div>
  );
}
