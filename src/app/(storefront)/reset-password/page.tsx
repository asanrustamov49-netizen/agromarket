import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { AuthScreen } from "@/modules/auth/components/auth-screen";
import { ResetPasswordForm } from "@/modules/auth/components/reset-password-form";

export const metadata: Metadata = {
  title: "Новый пароль",
  // В адресе страницы одноразовый ключ: не передаём его другим сайтам.
  referrer: "no-referrer",
};

type Props = PageProps<"/reset-password">;

export default function ResetPasswordPage({ searchParams }: Props) {
  return (
    <AuthScreen title="Новый пароль">
      <Suspense fallback={<p className="text-muted">Проверяем ссылку…</p>}>
        <ResetPassword searchParams={searchParams} />
      </Suspense>
    </AuthScreen>
  );
}

async function ResetPassword({ searchParams }: Pick<Props, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token === "string") return <ResetPasswordForm token={token} />;

  return (
    <>
      <p>Ссылка уже не действует. Запросите новую.</p>
      <Link href="/forgot-password" className={buttonStyles()}>
        Получить новую ссылку
      </Link>
    </>
  );
}
