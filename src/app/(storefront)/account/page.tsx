import type { Metadata } from "next";
import { Suspense } from "react";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireUser } from "@/modules/auth/server/current-user";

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
  const { name, email } = await requireUser();

  return (
    <div className="mt-7 flex max-w-xl flex-col gap-7">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
        <dt className="text-muted">Имя</dt>
        <dd className="font-medium wrap-anywhere">{name}</dd>
        <dt className="text-muted">Email</dt>
        <dd className="font-medium wrap-anywhere">{email}</dd>
      </dl>
      <SignOutButton />
    </div>
  );
}
