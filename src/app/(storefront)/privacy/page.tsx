import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Конфиденциальность",
  description: `Какие данные хранит ${siteConfig.name}, зачем они нужны и как их удалить.`,
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    title: "Что получаем от Google",
    items: [
      "Когда вы входите через Google, он передаёт нам имя, адрес почты и ссылку на фото профиля. Они нужны, чтобы создать аккаунт и узнавать вас при входе.",
      "К письмам, контактам и файлам в Google сайт доступа не просит. Пароль от Google мы не видим.",
    ],
  },
  {
    title: "Что вы указываете сами",
    items: [
      "Телефон: по нему продавец и покупатель договариваются о заказе.",
      "Адреса, если вы сохранили их в профиле.",
      "Название магазина, место выдачи, товары и их фото, если вы продаёте.",
    ],
  },
  {
    title: "Что сохраняется при работе сайта",
    items: [
      "Корзина, избранное, заказы и жалобы на товары.",
      "Для каждого входа: IP-адрес, браузер и время. Это помогает защищать аккаунты.",
      "Файл cookie, чтобы не входить заново. Он действует 30 дней. Рекламы и счётчиков посещений на сайте нет.",
    ],
  },
  {
    title: "Кто это видит",
    items: [
      "Продавец видит имя и телефон покупателя, который сделал у него заказ.",
      "Покупатель видит телефон продавца после заказа. Название магазина, область и товары видны всем.",
      "Администратор сайта видит аккаунты и заказы, чтобы разбирать жалобы.",
      "Данные не продаём и не передаём для рекламы. Сайт работает на серверах Vercel, база данных Neon находится во Франкфурте.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="page-width pt-6 md:pt-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl md:text-5xl">Конфиденциальность</h1>
        <p className="mt-3 text-muted">
          {siteConfig.name} — учебный проект для портфолио. Магазины и товары в
          нём показаны для примера. А вот данные вашего аккаунта настоящие,
          поэтому здесь описано, что с ними происходит.
        </p>
        {sections.map(({ title, items }) => (
          <section key={title} className="mt-8">
            <h2 className="text-xl md:text-2xl">{title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-muted">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-8">
          <h2 className="text-xl md:text-2xl">Как удалить свои данные</h2>
          <p className="mt-3">
            Телефон и адреса можно изменить в профиле. Чтобы удалить аккаунт,{" "}
            <a
              href={siteConfig.contactUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary underline underline-offset-4"
            >
              напишите нам на GitHub
            </a>
            . Обращение видно всем, поэтому не указывайте в нём почту и телефон:
            мы ответим, как подтвердить, что аккаунт ваш.
          </p>
        </section>
        <p className="mt-8 text-sm text-muted">
          Обновлено 25 декабря 2026 года
        </p>
      </div>
    </div>
  );
}
