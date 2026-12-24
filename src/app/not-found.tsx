import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-4 py-16">
      <h1 className="text-3xl font-semibold text-primary">Страница не найдена</h1>
      <p className="text-muted">
        Возможно, ссылка устарела или в адресе есть ошибка.
      </p>
      <Link
        href="/"
        className="self-start font-medium text-primary underline underline-offset-4"
      >
        Вернуться на главную
      </Link>
    </main>
  );
}
