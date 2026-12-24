import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import type { FormState } from "./form-state";

type SaveAction = (state: FormState, form: FormData) => Promise<FormState>;

/** Отправка через onSubmit: `<form action>` стёр бы введённое при ошибке. */
export function useSaveForm(action: SaveAction) {
  const [state, submit, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  // Ошибка может быть выше кнопки и не видна: переводим к первой из них.
  useEffect(() => {
    if (!state.errors) return;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    formRef.current = event.currentTarget;
    const form = new FormData(event.currentTarget);
    startTransition(() => submit(form));
  }

  return {
    onSubmit,
    pending,
    saved: state.saved === true,
    errorOf: (field: string) => state.errors?.[field]?.[0],
  };
}
