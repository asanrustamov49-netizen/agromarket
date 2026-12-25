"use client";

import { useState, useTransition, type MouseEvent } from "react";
import type { FormState } from "@/components/shared/form-state";
import { Button } from "@/components/ui/button";
import { submitDecision } from "../actions";
import type { Decision } from "../decisions";

type DecisionButtonProps = {
  decision: Decision;
  subjectId: string;
  label: string;
  /** Для программ чтения: о чём решение. */
  subject: string;
  variant?: "primary" | "soft" | "outline" | "quiet";
  /** Что произойдёт. Если задано, кнопка сначала переспросит. */
  confirm?: string;
};

export function DecisionButton({
  decision,
  subjectId,
  label,
  subject,
  variant = "outline",
  confirm,
}: DecisionButtonProps) {
  const [asking, setAsking] = useState(false);
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();
  const error = state.errors?.decision?.[0];

  const run = (event: MouseEvent<HTMLElement>) => {
    const menu = event.currentTarget.closest("dialog");
    startTransition(async () => {
      const result = await submitDecision(decision, subjectId);
      setState(result);
      setAsking(false);
      if (!result.errors) menu?.close();
    });
  };

  if (asking) {
    return (
      <div className="flex flex-col gap-2 md:items-end">
        <p className="max-w-72 text-base">{confirm}</p>
        <div className="flex gap-2">
          <Button size="compact" pending={pending} onClick={run} autoFocus>
            {label}
          </Button>
          <Button
            size="compact"
            variant="outline"
            disabled={pending}
            onClick={() => setAsking(false)}
          >
            Не надо
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col gap-1 md:items-end">
      <Button
        size="compact"
        variant={variant}
        pending={pending}
        onClick={confirm ? () => setAsking(true) : run}
      >
        {label}
        <span className="sr-only"> {subject}</span>
      </Button>
      {error && (
        <p role="alert" className="max-w-72 text-base text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
