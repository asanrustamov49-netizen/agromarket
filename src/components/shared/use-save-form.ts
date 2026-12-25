import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import type { FormState } from "./form-state";

type SaveAction = (state: FormState, form: FormData) => Promise<FormState>;

/**
 * Обычно работает onSubmit: один `<form action>` стёр бы введённое при ошибке.
 * `action` нужен для раннего нажатия: пока страница загружается, React запомнит
 * его и отправит форму сам. Для этого действие обёрнуто в обычную функцию.
 */
export function useSaveForm(action: SaveAction) {
  const [state, submit, pending] = useActionState(
    (previous: FormState, form: FormData) => action(previous, form),
    {},
  );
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
    formProps: { action: submit, onSubmit },
    pending,
    saved: state.saved === true,
    errorOf: (field: string) => state.errors?.[field]?.[0],
  };
}
