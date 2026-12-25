import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AuthScreen,
  authLinkStyles,
} from "@/modules/auth/components/auth-screen";
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form";
import { isEmailLoginEnabled } from "@/modules/auth/server/email-login";

export const metadata: Metadata = { title: "Восстановление пароля" };

export default function ForgotPasswordPage() {
  if (!isEmailLoginEnabled()) redirect("/login");

  return (
    <AuthScreen
      title="Забыли пароль?"
      description="Отправим на почту ссылку, чтобы задать новый."
    >
      <ForgotPasswordForm />
      <Link href="/login" className={`self-start ${authLinkStyles}`}>
        Вернуться ко входу
      </Link>
    </AuthScreen>
  );
}
