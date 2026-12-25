import type { Metadata } from "next";
import Link from "next/link";
import {
  AuthScreen,
  authLinkStyles,
} from "@/modules/auth/components/auth-screen";
import { GoogleSignIn } from "@/modules/auth/components/google-sign-in";
import { RegisterForm } from "@/modules/auth/components/register-form";
import { isEmailLoginEnabled } from "@/modules/auth/server/email-login";

export const metadata: Metadata = { title: "Регистрация" };

export default function RegisterPage() {
  return (
    <AuthScreen
      title="Регистрация"
      description="Один аккаунт для покупок и продаж."
    >
      <GoogleSignIn />
      {isEmailLoginEnabled() && <RegisterForm />}
      <Link href="/login" className={`self-start ${authLinkStyles}`}>
        Уже есть аккаунт? Войти
      </Link>
    </AuthScreen>
  );
}
