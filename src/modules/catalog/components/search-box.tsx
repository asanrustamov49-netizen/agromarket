"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { SearchModal } from "./search-modal";

/** Поиск в шапке: нажатие открывает окно с подсказками в середине экрана. */
export function SearchBox() {
  return (
    <Suspense fallback={<SearchTrigger search="" />}>
      <CurrentSearch />
    </Suspense>
  );
}

function CurrentSearch() {
  return <SearchTrigger search={useSearchParams().get("search") ?? ""} />;
}

function SearchTrigger({ search }: { search: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function openByKey(event: KeyboardEvent) {
      // event.code не зависит от раскладки: на русской это клавиша «л».
      if (!(event.ctrlKey || event.metaKey) || event.code !== "KeyK") return;
      event.preventDefault();
      if (!document.querySelector("dialog[open]")) setIsOpen(true);
    }
    document.addEventListener("keydown", openByKey);
    return () => document.removeEventListener("keydown", openByKey);
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-tour="search"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 w-full items-center gap-2.5 rounded-control bg-canvas px-3.5 text-left text-muted transition-colors hover:bg-surface"
      >
        <Icon name="search" />
        <span
          className={`min-w-0 flex-1 truncate ${search && "text-foreground"}`}
        >
          {search || "Найти продукт"}
        </span>
        <kbd className="shrink-0 font-sans text-xs max-xl:hidden">Ctrl K</kbd>
      </button>
      {isOpen && (
        <SearchModal
          search={search}
          trigger={trigger}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
