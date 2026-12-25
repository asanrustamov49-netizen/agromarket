"use client";

import { startTransition, useEffect } from "react";
import { markNotificationsSeen } from "../actions";

/** Отмечает прочитанным после открытия, а не при предзагрузке страницы. */
export function MarkSeen({ until }: { until: Date }) {
  const time = until.getTime();
  useEffect(() => {
    startTransition(() => markNotificationsSeen(new Date(time)));
  }, [time]);
  return null;
}
