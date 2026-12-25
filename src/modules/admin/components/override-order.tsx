"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/components/shared/form-state";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { overrideReasons } from "@/modules/orders/statuses";
import { overrideOrder } from "../actions";

export function OverrideOrder({ partId }: { partId: string }) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <Button variant="outline" size="compact" onClick={() => setAsking(true)}>
        Отменить заказ
      </Button>
    );
  }

  return (
    <div className="grid max-w-md gap-3">
      <SelectField
        label="Почему отменяете"
        hint="Причину увидят покупатель и продавец. Товар вернётся в продажу."
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={state.errors?.reason?.[0]}
      >
        <option value="" disabled>
          Выберите причину
        </option>
        {Object.entries(overrideReasons).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </SelectField>
      <div className="flex flex-wrap gap-2">
        <Button
          size="compact"
          pending={pending}
          onClick={() =>
            startTransition(async () =>
              setState(await overrideOrder(partId, reason)),
            )
          }
        >
          Отменить заказ
        </Button>
        <Button
          size="compact"
          variant="outline"
          disabled={pending}
          onClick={() => setAsking(false)}
        >
          Назад
        </Button>
      </div>
      {state.errors?.decision && (
        <p role="alert" className="text-danger">
          {state.errors.decision[0]}
        </p>
      )}
    </div>
  );
}
