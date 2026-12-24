"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { authErrorMessage, type AuthError } from "../error-messages";

type FormState = { error?: string; values: Record<string, string> };

type AuthFormProps = {
  submitLabel: string;
  pendingLabel: string;
  /** Возвращает ошибку сервера или null, если всё получилось. */
  onSubmit: (values: Record<string, string>) => Promise<AuthError | null>;
  /** `values` возвращает введённое после ошибки: React очищает форму сам. */
  children: (values: Record<string, string>) => ReactNode;
};

export function AuthForm({
  submitLabel,
  pendingLabel,
  onSubmit,
  children,
}: AuthFormProps) {
  const [state, action, pending] = useActionState(
    async (_: FormState, form: FormData): Promise<FormState> => {
      const values = Object.fromEntries(
        Array.from(form, ([name, value]) => [name, String(value)]),
      );
      const error = await onSubmit(values).catch((): AuthError => ({}));
      return { error: error ? authErrorMessage(error) : undefined, values };
    },
    { values: {} },
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      {children(state.values)}
      {state.error && (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" pending={pending}>
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
