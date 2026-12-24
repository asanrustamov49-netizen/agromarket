import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/modules/auth/server/current-user";
import { AddressForm } from "@/modules/users/components/address-form";
import { listRegions } from "@/modules/users/server/regions";

export const metadata: Metadata = { title: "Новый адрес" };

export default function NewAddressPage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4.5 pt-6 pb-8 md:pt-14">
      <h1 className="mb-7 text-3xl md:text-5xl">Новый адрес</h1>
      <Suspense fallback={<p className="text-muted">Загружаем…</p>}>
        <NewAddress />
      </Suspense>
    </div>
  );
}

async function NewAddress() {
  await requireUser();
  return <AddressForm regions={await listRegions()} />;
}
