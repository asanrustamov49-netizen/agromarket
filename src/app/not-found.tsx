import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { StatusMessage } from "@/components/ui/status-message";

export default function NotFound() {
  return (
    <main className="page-width flex flex-1 flex-col justify-center">
      <p className="text-3xl">
        <Logo />
      </p>
      <StatusMessage
        headingLevel="h1"
        title="Страница не найдена"
        description="Возможно, ссылка устарела или в адресе есть ошибка."
        action={
          <Link href="/" className={buttonStyles()}>
            Вернуться на главную
          </Link>
        }
      />
    </main>
  );
}
