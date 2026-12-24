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
  /** Кнопка покупки. Лежит поверх ссылки, которая занимает всю карточку. */
  action?: ReactNode;
};

export function ProductCard({ product, action }: ProductCardProps) {
  const { href, title, price, unit, origin, imageUrl, isAvailable } = product;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-photo bg-surface">
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes="(min-width: 1240px) 276px, (min-width: 768px) 25vw, 50vw"
          className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${isAvailable ? "" : "opacity-45 grayscale"}`}
        />
      </div>
      <p className="mt-3 text-base text-muted">
        <span className="text-2xl font-semibold tracking-tight text-foreground">
          {formatSom(price)}
        </span>{" "}
        сом/{unit}
      </p>
      <h3 className="mt-1 leading-snug font-medium">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:rounded-photo focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-primary"
        >
          {title}
        </Link>
      </h3>
      <p className="mt-0.5 mb-3 text-base text-muted">{origin}</p>
      <div className="relative z-10 mt-auto grid">
        {isAvailable ? (
          action
        ) : (
          <p className="flex min-h-13 items-center justify-center rounded-control bg-surface text-muted">
            Нет в наличии
          </p>
        )}
      </div>
    </article>
  );
}
