import type { Metadata } from "next";
import Link from "next/link";
import { AuthScreen, authLinkStyles } from "@/modules/auth/components/auth-screen";
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Восстановление пароля" };

export default function ForgotPasswordPage() {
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
