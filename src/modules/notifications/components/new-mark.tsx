"use client";

import { useEffect, useRef, useState } from "react";

/** Пометка держится, пока человек читает страницу, и гаснет после ухода с неё. */
export function NewMark({ isNew }: { isNew: boolean }) {
  const [isShown, setIsShown] = useState(isNew);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // React в разработке отключает и сразу включает эффект: это не уход.
    clearTimeout(timer.current);
    return () => {
      timer.current = setTimeout(() => setIsShown(false));
    };
  }, []);

  return (
    isShown && (
      <span className="rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold text-white">
        Новое
      </span>
    )
  );
}
