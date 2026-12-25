"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelOrder } from "../actions";

/** Отменить можно, пока продавец не принял заказ. Второй шаг — от случайного нажатия. */
export function CancelOrder({ partId }: { partId: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <Button variant="outline" onClick={() => setAsking(true)}>
        Отменить заказ
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="font-medium">Отменить заказ у этого продавца?</p>
      <div className="flex flex-wrap gap-2 max-md:*:flex-auto">
        <Button
          pending={pending}
          onClick={() =>
            startTransition(async () => {
              const { errors } = await cancelOrder(partId);
              setError(errors?.order?.[0]);
            })
          }
        >
          Да, отменить
        </Button>
        <Button variant="outline" onClick={() => setAsking(false)}>
          Оставить
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
