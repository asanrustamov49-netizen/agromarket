import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";

export default function NotFound() {
  return (
    <main className="page-width flex flex-1 flex-col justify-center">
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
