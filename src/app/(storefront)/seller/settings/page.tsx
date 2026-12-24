import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/modules/auth/server/current-user";
import { ShopForm } from "@/modules/sellers/components/shop-form";
import { findShop } from "@/modules/sellers/server/shop";
import { getPhone } from "@/modules/users/server/profile";
import { listRegions } from "@/modules/users/server/regions";

export const metadata: Metadata = { title: "Настройки магазина" };

export default function ShopSettingsPage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4.5 pt-4 md:pt-12">
      <Link
        href="/seller"
        className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
      >
        Мой магазин
      </Link>
      <h1 className="mt-1 mb-7 text-3xl md:text-5xl">Настройки магазина</h1>
      <Suspense fallback={<p className="text-muted">Загружаем…</p>}>
        <ShopSettings />
      </Suspense>
    </div>
  );
}

async function ShopSettings() {
  const { id } = await requireUser();
  const [shop, phone, regions] = await Promise.all([
    findShop(id),
    getPhone(id),
    listRegions(),
  ]);
  if (!shop) redirect("/seller");

  return <ShopForm regions={regions} shop={shop} needsPhone={!phone} />;
}
