"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { makeAddressDefault, removeAddress } from "../actions";

const actionStyles =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline disabled:text-muted";

type AddressActionsProps = { id: string; isDefault: boolean };

export function AddressActions({ id, isDefault }: AddressActionsProps) {
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: (id: string) => Promise<void>) =>
    startTransition(async () => {
      setFailed(false);
      await action(id).catch(() => setFailed(true));
    });

  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-5">
      {confirming ? (
        <>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(removeAddress)}
            className={`${actionStyles} text-danger`}
          >
            {pending ? "Удаляем…" : "Да, удалить"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(false)}
            className={actionStyles}
          >
            Оставить
          </button>
        </>
      ) : (
        <>
          <Link href={`/account/addresses/${id}`} className={actionStyles}>
            Изменить
          </Link>
          {!isDefault && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(makeAddressDefault)}
              className={actionStyles}
            >
              Сделать основным
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(true)}
            className={actionStyles}
          >
            Удалить
          </button>
        </>
      )}
      {failed && (
        <p role="alert" className="w-full text-danger">
          Не получилось. Попробуйте ещё раз.
        </p>
      )}
    </div>
  );
}
