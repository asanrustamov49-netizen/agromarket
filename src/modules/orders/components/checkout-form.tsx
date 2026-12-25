"use client";

import Link from "next/link";
import { useSaveForm } from "@/components/shared/use-save-form";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { formatSom } from "@/lib/format/money";
import { submitOrder } from "../actions";

type CheckoutFormProps = {
  orderKey: string;
  /** Строки корзины в том виде, в каком их видит покупатель. */
  seen: string[];
  total: string;
  name: string;
  phone: string | null;
};

export function CheckoutForm({
  orderKey,
  seen,
  total,
  name,
  phone,
}: CheckoutFormProps) {
  const { formProps, pending, errorOf } = useSaveForm(submitOrder);
  const error = errorOf("order");

  return (
    <form
      {...formProps}
      noValidate
      className="flex flex-col gap-5 panel border-2! border-primary! p-5 md:sticky md:top-28 md:p-7"
    >
      <input type="hidden" name="key" value={orderKey} />
      {seen.map((line) => (
        <input key={line} type="hidden" name="seen" value={line} />
      ))}
      <p className="flex items-baseline justify-between gap-4 text-xl">
        Итого
        <span className="text-3xl font-semibold tracking-tight">
          {formatSom(total)} сом
        </span>
      </p>
      {!name && (
        <TextField
          label="Ваше имя"
          name="name"
          autoComplete="name"
          maxLength={100}
          error={errorOf("name")}
          required
        />
      )}
      {!phone && (
        <TextField
          label="Телефон"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="0555 123 456"
          hint="Продавец увидит его в заказе"
          error={errorOf("phone")}
          required
        />
      )}
      {phone && (
        <p>
          Ваш телефон для продавца: {phone}.{" "}
          <Link
            href="/account"
            className="font-medium text-primary underline underline-offset-4"
          >
            Изменить
          </Link>
        </p>
      )}
      <p className="text-primary-deep">
        Вы забираете товар сами и платите продавцу при получении.
      </p>
      <p>Это учебный проект: заказ не приведёт к настоящей покупке.</p>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <Button type="submit" pending={pending} disabled={seen.length === 0}>
        {pending ? "Оформляем…" : "Заказать"}
      </Button>
    </form>
  );
}
