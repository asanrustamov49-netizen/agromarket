"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { togglePaused } from "../actions";
import type { OwnProduct } from "../types";

export function PauseButton({ product }: { product: OwnProduct }) {
  const [pending, startTransition] = useTransition();
  const isPaused = product.status === "paused";

  return (
    <Button
      variant={isPaused ? "primary" : "outline"}
      pending={pending}
      onClick={() =>
        startTransition(() => togglePaused(product.id, !isPaused))
      }
    >
      {isPaused ? "Вернуть в продажу" : "Снять с продажи"}
    </Button>
  );
}
