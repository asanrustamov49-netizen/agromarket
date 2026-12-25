"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/components/shared/form-state";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { advanceOrder, rejectOrder, withdrawOrder } from "../actions";
import {
  rejectReasons,
  withdrawReasons,
  type SellerOrderStatus,
} from "../statuses";

/** У каждого состояния одна главная кнопка: что сделать дальше. */
const nextStep: Partial<
  Record<SellerOrderStatus, { move: string; label: string }>
> = {
  pending_confirmation: { move: "accept", label: "Принять" },
  accepted: { move: "prepare", label: "Начать собирать" },
  preparing: { move: "ready", label: "Собрано, можно забирать" },
  ready_for_pickup: { move: "complete", label: "Выдан и оплачен" },
};

/** До принятия заказ отклоняют, после — отменяют. */
function stopStep(status: SellerOrderStatus) {
  if (status === "pending_confirmation") {
    return {
      label: "Отклонить",
      confirm: "Отклонить заказ",
      question: "Почему отклоняете",
      reasons: Object.entries(rejectReasons),
      action: rejectOrder,
    };
  }
  return {
    label: "Отменить",
    confirm: "Отменить заказ",
    question: "Почему отменяете",
    reasons: Object.entries(withdrawReasons).filter(
      ([key]) => key !== "no-show" || status === "ready_for_pickup",
    ),
    action: withdrawOrder,
  };
}

type Props = { partId: string; status: SellerOrderStatus };

export function SellerOrderActions({ partId, status }: Props) {
  const [stopping, setStopping] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();
  const next = nextStep[status];
  if (!next) return null;
  const stop = stopStep(status);

  const run = (action: () => Promise<FormState>) =>
    startTransition(async () => setState(await action()));

  return (
    <div className="flex flex-col gap-3">
      {stopping ? (
        <>
          <SelectField
            label={stop.question}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            error={state.errors?.reason?.[0]}
          >
            <option value="" disabled>
              Выберите причину
            </option>
            {stop.reasons.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </SelectField>
          <p className="text-base text-muted">
            Товар вернётся в продажу. Если его больше нет, исправьте остаток.
          </p>
          <div className="flex flex-wrap gap-2 max-md:*:flex-auto">
            <Button
              pending={pending}
              onClick={() => run(() => stop.action(partId, reason))}
            >
              {stop.confirm}
            </Button>
            <Button variant="outline" onClick={() => setStopping(false)}>
              Назад
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap gap-2 max-md:*:flex-auto">
          <Button
            pending={pending}
            onClick={() => run(() => advanceOrder(partId, next.move))}
          >
            {next.label}
          </Button>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => setStopping(true)}
          >
            {stop.label}
          </Button>
        </div>
      )}
      {state.errors?.order && (
        <p role="alert" className="text-danger">
          {state.errors.order[0]}
        </p>
      )}
    </div>
  );
}
