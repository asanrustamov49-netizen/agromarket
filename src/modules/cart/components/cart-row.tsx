"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { formatSom } from "@/lib/format/money";
import { minQuantity, offerProblem } from "@/modules/products/availability";
import { toInput, units } from "@/modules/products/units";
import { removeFromCart, submitCartItem } from "../actions";
import type { CartItem } from "../cart";
import { photoUrl } from "@/modules/products/photo-url";
import { QuantityInput } from "./quantity-input";

export function CartRow({ item }: { item: CartItem }) {
  const { productId, name, price, unit, problem } = item;
  // Пусто — показываем количество с сервера; иначе то, что набирает человек.
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const saved = toInput(item.quantity);
  const message = error ?? problem;

  function commit(value: string) {
    if (value === saved && !pending) return setDraft(undefined);
    const form = new FormData();
    form.set("quantity", value);
    startTransition(async () => {
      const { errors } = await submitCartItem(productId, {}, form);
      setError(errors?.quantity?.[0]);
      // Не принятое количество не оставляем на экране: закажется прежнее.
      if (errors) setDraft(undefined);
    });
  }

  return (
    <li className="flex gap-3 border-b md:gap-4 border-border py-5 last:border-b-0">
      <div className="relative size-16 shrink-0 md:size-22 overflow-hidden rounded-photo bg-surface">
        <Image
          src={photoUrl(item.photoKey)}
          alt=""
          fill
          sizes="88px"
          className={`object-cover ${problem ? "opacity-50" : ""}`}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap justify-between gap-x-4">
          <Link
            href={`/product/${productId}`}
            className="font-medium wrap-anywhere underline-offset-4 hover:underline"
          >
            {name}
          </Link>
          {!problem && (
            <span className="font-semibold">{formatSom(item.amount)} сом</span>
          )}
        </div>
        <p className="text-base text-muted">
          {formatSom(price)} сом за 1 {units[unit].label}
        </p>
        {message && (
          <p role="alert" className="text-base text-danger">
            {message}
          </p>
        )}
        {/* На телефоне кнопки занимают всю ширину, под фото. */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 max-md:mt-3 max-md:-ml-19 md:justify-start">
          {!offerProblem(item) && (
            <QuantityInput
              label={name}
              unit={unit}
              min={minQuantity(item)}
              max={item.stock}
              value={draft ?? saved}
              invalid={Boolean(message)}
              onChange={setDraft}
              onCommit={commit}
            />
          )}
          <button
            type="button"
            aria-label={`Убрать: ${name}`}
            disabled={pending}
            onClick={() => startTransition(() => removeFromCart(productId))}
            className="min-h-11 font-medium text-primary underline-offset-4 hover:underline disabled:text-muted"
          >
            Убрать
          </button>
        </div>
      </div>
    </li>
  );
}
