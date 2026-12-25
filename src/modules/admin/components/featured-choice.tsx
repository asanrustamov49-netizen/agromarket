"use client";

import Image from "next/image";
import { useOptimistic, useState, useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { formatSom } from "@/lib/format/money";
import { photoUrl } from "@/modules/products/photo-url";
import { units } from "@/modules/products/units";
import { submitDecision } from "../actions";
import type { FeaturedChoice as Choice } from "../server/featured";

/** Нажатие на фото добавляет товар на главную или убирает его. */
export function FeaturedChoice({ product }: { product: Choice }) {
  const { id, name, photoKey, unit, price, shop, isOnSale } = product;
  const [isFeatured, setFeatured] = useOptimistic(product.isFeatured);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setFeatured(!isFeatured);
      const state = await submitDecision(
        isFeatured ? "product.unfeatured" : "product.featured",
        id,
      );
      setError(state.errors?.decision?.[0]);
    });

  return (
    <div>
      <button
        type="button"
        aria-pressed={isFeatured}
        disabled={pending}
        onClick={toggle}
        className="group block w-full text-left"
      >
        <span className="relative block aspect-square overflow-hidden rounded-photo bg-surface outline-primary group-aria-pressed:outline-3 group-aria-pressed:outline-offset-2">
          <Image
            src={photoUrl(photoKey)}
            alt=""
            fill
            sizes="(min-width: 1024px) 180px, 45vw"
            className={`object-cover ${isOnSale ? "" : "opacity-45 grayscale"}`}
          />
          <span className="absolute top-2 right-2 grid size-9 place-items-center rounded-full bg-background text-transparent transition-colors group-hover:text-border-strong group-aria-pressed:bg-primary group-aria-pressed:text-white">
            <Icon name="check" />
          </span>
        </span>
        <span className="mt-2.5 block leading-snug font-medium wrap-anywhere group-hover:text-primary">
          {name}
        </span>
        <span className="block text-base text-muted wrap-anywhere">
          {formatSom(price)} сом/{units[unit].label}
          <br />
          {shop}
        </span>
      </button>
      {!isOnSale && (
        <p className="text-base text-danger">Сейчас не продаётся</p>
      )}
      {error && (
        <p role="alert" className="text-base text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
