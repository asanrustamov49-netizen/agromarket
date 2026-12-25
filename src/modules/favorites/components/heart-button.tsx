"use client";

import { useOptimistic } from "react";
import { Icon } from "@/components/ui/icon";
import { toggleFavorite } from "../actions";
import { heartStyles } from "./heart-styles";

type HeartButtonProps = { productId: string; isFavorite: boolean };

/** Форма, а не onClick: нажатие до загрузки скриптов React повторит сам. */
export function HeartButton({ productId, isFavorite }: HeartButtonProps) {
  const [isOn, setIsOn] = useOptimistic(isFavorite);

  async function toggle() {
    setIsOn(!isOn);
    await toggleFavorite(productId, !isOn);
  }

  return (
    <form action={toggle}>
      <button
        type="submit"
        aria-pressed={isOn}
        aria-label="В избранное"
        title={isOn ? "Убрать из избранного" : "В избранное"}
        className={`${heartStyles} aria-pressed:text-primary aria-pressed:[&>svg]:fill-current`}
      >
        <Icon name="heart" />
      </button>
    </form>
  );
}
