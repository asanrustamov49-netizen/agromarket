import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { requireUser } from "@/modules/auth/server/current-user";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { MarkSeen } from "@/modules/notifications/components/mark-seen";
import { NotificationList } from "@/modules/notifications/components/notification-list";
import { listNotifications } from "@/modules/notifications/server/notifications";

export const metadata: Metadata = { title: "Уведомления" };

export default function NotificationsPage() {
  return (
    <div className="page-width pt-6 md:pt-8">
      <h1 className="mb-6 text-3xl md:text-5xl">Уведомления</h1>
      <Suspense fallback={<p className="text-muted">Загружаем уведомления…</p>}>
        <Notifications />
      </Suspense>
    </div>
  );
}

async function Notifications() {
  const { id } = await requireUser();
  const items = await listNotifications(id);

  if (items.length === 0) {
    return (
      <>
        <StatusMessage
          title="Пока ничего нового"
          description="Здесь появятся ответы продавцов и новые заказы в вашем магазине."
          action={
            <Link href="/catalog" className={buttonStyles()}>
              Открыть каталог
            </Link>
          }
        />
        <ProductShelf title="Недавно добавили" />
      </>
    );
  }
  return (
    <>
      <NotificationList items={items} />
      {items[0].isNew && <MarkSeen until={items[0].createdAt} />}
      {items.length <= 4 && <ProductShelf title="Недавно добавили" />}
    </>
  );
}
