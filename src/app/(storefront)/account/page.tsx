import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireUser } from "@/modules/auth/server/current-user";
import { AddressList } from "@/modules/users/components/address-list";
import { ProfileForm } from "@/modules/users/components/profile-form";
import { formatPhone } from "@/modules/users/phone";
import { listAddresses } from "@/modules/users/server/addresses";
import { getPhone } from "@/modules/users/server/profile";

export const metadata: Metadata = { title: "Профиль" };

export default function AccountPage() {
  return (
    <div className="page-width pt-6 pb-8 md:pt-14">
      <h1 className="text-3xl md:text-5xl">Профиль</h1>
      <Suspense
        fallback={<p className="mt-7 text-muted">Загружаем профиль…</p>}
      >
        <AccountDetails />
      </Suspense>
    </div>
  );
}

async function AccountDetails() {
  const { id, name, email } = await requireUser();
  const [phone, addresses] = await Promise.all([
    getPhone(id),
    listAddresses(id),
  ]);

  return (
    <>
      <div className="mt-8 grid gap-12 md:mt-10 md:grid-cols-2 md:gap-20">
        <section>
          <h2 className="mb-5 text-2xl">Личные данные</h2>
          <ProfileForm
            name={name}
            email={email}
            phone={phone ? formatPhone(phone) : ""}
          />
        </section>
        <section>
          <h2 className="mb-5 text-2xl">Адреса доставки</h2>
          <AddressList addresses={addresses} />
          <Link
            href="/account/addresses/new"
            className={`mt-5 ${buttonStyles("soft")}`}
          >
            Добавить адрес
          </Link>
        </section>
      </div>
      <div className="mt-12 border-t border-border pt-6">
        <SignOutButton />
      </div>
    </>
  );
}
