import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/modules/auth/server/current-user";
import { AddressForm } from "@/modules/users/components/address-form";
import { addressIdSchema } from "@/modules/users/schemas";
import { findAddress } from "@/modules/users/server/addresses";
import { listRegions } from "@/modules/users/server/regions";

export const metadata: Metadata = { title: "Изменить адрес" };

type Props = PageProps<"/account/addresses/[id]">;

export default function EditAddressPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-xl px-4.5 pt-6 pb-8 md:pt-14">
      <h1 className="mb-7 text-3xl md:text-5xl">Изменить адрес</h1>
      <Suspense fallback={<p className="text-muted">Загружаем адрес…</p>}>
        <EditAddress params={params} />
      </Suspense>
    </div>
  );
}

async function EditAddress({ params }: Pick<Props, "params">) {
  const user = await requireUser();
  const id = addressIdSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const [address, regions] = await Promise.all([
    findAddress(user.id, id.data),
    listRegions(),
  ]);
  if (!address) notFound();

  return <AddressForm regions={regions} address={address} />;
}
