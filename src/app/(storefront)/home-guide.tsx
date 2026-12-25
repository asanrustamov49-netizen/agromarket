import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { questions } from "@/components/layout/guide/questions";
import { Question } from "@/components/ui/question";
import { ANSWER_HOURS } from "@/modules/orders/statuses";

const steps = [
  {
    title: "Закажите",
    text: "Положите в корзину продукты от разных фермеров и оформите всё одним заказом.",
  },
  {
    title: "Дождитесь ответа",
    text: `Каждый продавец подтверждает свою часть. Не ответит за ${ANSWER_HOURS} часов, и заказ отменится сам.`,
  },
  {
    title: "Заберите",
    text: "Когда статус станет «Можно забирать», приезжайте и платите на месте.",
  },
];

/** Приглашение продавцу. */
export function SellInvitation() {
  return (
    <section className="page-width pt-8 md:pt-12">
      <div className="on-primary grid overflow-hidden rounded-cover bg-primary text-white md:grid-cols-[1fr_1fr]">
        <div className="flex flex-col items-start p-5 md:p-8 lg:p-10">
          <h2 className="text-3xl md:text-4xl">Продавайте свой урожай</h2>
          <p className="mt-3 mb-6 max-w-lg md:mb-7">
            Магазин заработает сразу, ждать одобрения не нужно. Для товара
            хватит фото, цены и количества.
          </p>
          <Link href="/seller" className={`mt-auto ${buttonStyles("accent")}`}>
            Открыть магазин
          </Link>
        </div>
        <div className="relative min-h-72 max-md:hidden">
          <Image
            src="/images/covers/market.jpg"
            alt="Прилавок с деревянными ящиками: зелень, морковь, свёкла, редис и капуста"
            fill
            sizes="720px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

export function OrderSteps() {
  return (
    <section className="page-width pt-12 max-md:hidden">
      <h2 className="mb-4 text-4xl">Как проходит заказ</h2>
      <ol className="panel grid grid-cols-3">
        {steps.map(({ title, text }, index) => (
          <li
            key={title}
            className="border-r border-border p-6 last:border-r-0"
          >
            <span className="grid size-8 place-items-center rounded-full bg-accent text-base font-semibold">
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg font-medium">{title}</h3>
            <p className="mt-1 text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Questions() {
  return (
    <section className="page-width grid grid-cols-[2fr_3fr] gap-8 pt-12 max-md:hidden">
      <div>
        <h2 className="text-4xl">Вопросы покупателей</h2>
        <p className="mt-3 max-w-xs text-muted">
          Избранное, корзина и заказы хранятся в вашем профиле.
        </p>
        <Link href="/account" className={`mt-5 ${buttonStyles("outline")}`}>
          Открыть профиль
        </Link>
      </div>
      <div className="panel px-6">
        {questions.map(({ title, text }) => (
          <Question key={title} title={title}>
            {text}
          </Question>
        ))}
      </div>
    </section>
  );
}
