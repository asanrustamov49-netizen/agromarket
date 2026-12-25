"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/components/shared/form-state";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { submitComplaint } from "../actions";
import { complaintReasons } from "../complaints";
import { ComplaintSent } from "./complaint-sent";
import { complaintLinkStyles } from "./complaint-styles";

export function ComplaintForm({ productId }: { productId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  if (state.saved) return <ComplaintSent />;
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={complaintLinkStyles}
      >
        Пожаловаться на товар
      </button>
    );
  }
  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5">
      <SelectField
        label="Что не так с товаром"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={state.errors?.reason?.[0]}
      >
        <option value="" disabled>
          Выберите причину
        </option>
        {Object.entries(complaintReasons).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </SelectField>
      <div className="flex flex-wrap gap-2">
        <Button
          pending={pending}
          onClick={() =>
            startTransition(async () =>
              setState(await submitComplaint(productId, reason)),
            )
          }
        >
          Отправить жалобу
        </Button>
        <Button variant="outline" onClick={() => setIsOpen(false)}>
          Назад
        </Button>
      </div>
    </div>
  );
}
