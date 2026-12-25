"use client";

import Form from "next/form";
import { useEffect, useState, type KeyboardEvent, type RefObject } from "react";
import { CloseButton } from "@/components/ui/close-button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import type { Suggestions } from "../suggestions";
import { SearchSuggestions } from "./search-suggestions";

const TYPING_PAUSE = 180;

type SearchModalProps = {
  search: string;
  trigger: RefObject<HTMLElement | null>;
  onClose: () => void;
};

/** Окно вырастает из строки поиска в шапке и встаёт в середину. */
function growFrom(trigger: HTMLElement, dialog: HTMLDialogElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = trigger.getBoundingClientRect();
  const width = dialog.offsetWidth;
  const height = dialog.offsetHeight;
  const right = Math.max(width - from.width, 0);
  dialog.animate(
    [
      {
        opacity: 1,
        transform: `translate(${from.left - dialog.offsetLeft}px, ${from.top - dialog.offsetTop}px)`,
        clipPath: `inset(0 ${right}px ${height - from.height}px 0 round 10px)`,
      },
      {
        opacity: 1,
        transform: "none",
        clipPath: "inset(0 0 0 0 round 14px)",
      },
    ],
    { duration: 340, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
  );
}

/** Стрелки вверх и вниз ходят по подсказкам, как в обычном списке. */
function moveByArrows(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const stops = [
    ...event.currentTarget.querySelectorAll<HTMLElement>("input, a[href]"),
  ];
  const next = stops.indexOf(document.activeElement as HTMLElement) + step;
  stops[Math.min(Math.max(next, 0), stops.length - 1)]?.focus();
}

export function SearchModal({ search, trigger, onClose }: SearchModalProps) {
  const [text, setText] = useState(search);
  const query = text.trim();
  const { found, hasFailed } = useSuggestions(query);

  function animate(dialog: HTMLDialogElement) {
    dialog.querySelector("input")?.select();
    if (trigger.current) growFrom(trigger.current, dialog);
  }

  return (
    <Modal
      label="Поиск"
      onClose={onClose}
      onOpen={animate}
      className="mx-auto mt-2 w-[min(100%-1rem,42rem)] rounded-photo bg-background md:mt-[9vh]"
    >
      <div
        onKeyDown={moveByArrows}
        className="flex max-h-[calc(100dvh-1rem)] flex-col md:max-h-[80vh]"
      >
        <Form
          action="/catalog"
          role="search"
          onSubmit={(event) => event.currentTarget.closest("dialog")?.close()}
          className="flex items-center gap-2.5 border-b border-border py-1.5 pr-1.5 pl-4 text-muted"
        >
          <Icon name="search" />
          <input
            type="search"
            name="search"
            aria-label="Найти продукт"
            placeholder="Найти продукт"
            autoComplete="off"
            maxLength={60}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-lg text-foreground outline-none placeholder:text-muted"
          />
          {text && (
            <button
              type="button"
              onClick={(event) => {
                setText("");
                event.currentTarget.form?.querySelector("input")?.focus();
              }}
              className="min-h-11 px-2 text-base transition-colors hover:text-foreground"
            >
              Очистить
            </button>
          )}
          <CloseButton />
        </Form>
        <div className="min-h-60 relative overflow-y-auto overscroll-contain p-2 md:p-3">
          <SearchSuggestions
            query={query}
            found={found}
            hasFailed={hasFailed}
          />
        </div>
      </div>
    </Modal>
  );
}

/** Пока ждём новый ответ, на экране остаются прежние подсказки. */
function useSuggestions(query: string) {
  const [found, setFound] = useState<Suggestions>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const response = await fetch(
            `/api/search?${new URLSearchParams({ search: query })}`,
            { signal: request.signal },
          );
          if (!response.ok) throw new Error(`Поиск: ${response.status}`);
          setFound(await response.json());
          setHasFailed(false);
        } catch {
          if (!request.signal.aborted) setHasFailed(true);
        }
      },
      query ? TYPING_PAUSE : 0,
    );
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [query]);

  return { found, hasFailed };
}
