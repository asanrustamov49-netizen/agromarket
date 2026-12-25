import { Icon } from "./icon";

/** Крестик для `Modal`: закрытие срабатывает по `data-close`. */
export function CloseButton() {
  return (
    <button
      type="button"
      data-close
      aria-label="Закрыть"
      className="grid size-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-canvas hover:text-foreground"
    >
      <Icon name="close" />
    </button>
  );
}
