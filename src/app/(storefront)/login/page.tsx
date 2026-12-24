import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthScreen, authLinkStyles } from "@/modules/auth/components/auth-screen";
import { GoogleButton } from "@/modules/auth/components/google-button";
import { LoginForm } from "@/modules/auth/components/login-form";
import { returnErrorMessage } from "@/modules/auth/error-messages";
import { isGoogleEnabled } from "@/modules/auth/server/google";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthScreen title="Вход">
      <Suspense>
        <LoginNotice searchParams={searchParams} />
      </Suspense>
      {isGoogleEnabled() && (
        <>
          <GoogleButton />
          <p className="text-center text-muted">или по email</p>
        </>
      )}
      <LoginForm />
      <div className="flex flex-col items-start">
        <Link href="/register" className={authLinkStyles}>
          Создать аккаунт
        </Link>
        <Link href="/forgot-password" className={authLinkStyles}>
          Забыли пароль?
        </Link>
      </div>
    </AuthScreen>
  );
}

async function LoginNotice({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error, verified, reset } = await searchParams;

  if (typeof error === "string") {
    return (
      <p role="alert" className="text-danger">
        {returnErrorMessage(error)}
      </p>
    );
  }
  if (!verified && !reset) return null;

  return (
    <p role="status" className="rounded-control bg-tint px-4 py-3">
      {reset ? "Пароль изменён." : "Почта подтверждена."} Теперь войдите.
    </p>
  );
}
