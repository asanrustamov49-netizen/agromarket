import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatSom } from "@/lib/format/money";

export type ProductCardData = {
  href: string;
  title: string;
  /** Строка NUMERIC из базы, в сомах. */
  price: string;
  unit: string;
  origin: string;
  imageUrl: string;
  isAvailable: boolean;
};

type ProductCardProps = {
  product: ProductCardData;
  isFirstScreen?: boolean;
  /** Кнопка покупки. Лежит поверх ссылки, которая занимает всю карточку. */
  action?: ReactNode;
  /** Кнопка в углу фото, например сердце. */
  corner?: ReactNode;
};

export function ProductCard({
  product,
  isFirstScreen = false,
  action,
  corner,
}: ProductCardProps) {
  const { href, title, price, unit, origin, imageUrl, isAvailable } = product;

  return (
    <article
      data-tour="card"
      className="card-rise panel group relative flex flex-col transition-[border-color,scale] duration-200 has-[a:active]:scale-[0.98] hover:border-border-strong"
    >
      <div className="relative aspect-square md:aspect-5/4 overflow-hidden rounded-t-[0.8125rem] bg-surface">
        <Image
          src={imageUrl}
          alt=""
          fill
          loading={isFirstScreen ? "eager" : "lazy"}
          fetchPriority={isFirstScreen ? "high" : "auto"}
          sizes="(min-width: 1440px) 335px, (min-width: 768px) 25vw, 50vw"
          className={`object-cover transition-[scale] duration-500 ease-out md:group-hover:scale-105 ${isAvailable ? "" : "opacity-45 grayscale"}`}
        />
        {/* Ценник: белый вырез в углу фото, как на базарном ящике. */}
        <p className="absolute -bottom-px -left-px rounded-tr-photo bg-background pt-2 pr-3.5 pl-3 text-base md:pl-4 text-muted">
          <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums md:text-[1.375rem]">
            {formatSom(price)}
          </span>{" "}
          сом/{unit}
        </p>
      </div>
      {corner}
      <h3 className="mt-1 px-3 leading-snug font-medium md:px-4 wrap-anywhere transition-colors group-hover:text-primary">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:rounded-photo focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-primary"
        >
          {title}
        </Link>
      </h3>
      <p className="mt-0.5 px-3 pb-3 text-base leading-snug text-muted md:px-4 md:pb-4">
        {origin}
      </p>
      <div className="relative z-10 mt-auto grid px-3 pb-3 empty:hidden md:px-4 md:pb-4">
        {isAvailable ? (
          action
        ) : (
          <p className="text-base font-medium text-danger">Нет в наличии</p>
        )}
      </div>
    </article>
  );
}
