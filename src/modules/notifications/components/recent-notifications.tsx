"use client";

import Link from "next/link";
import { startTransition, useEffect, useState, type ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button";
import { CloseButton } from "@/components/ui/close-button";
import { headerButtonStyles } from "@/components/ui/header-button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { TabButtons } from "@/components/ui/tab-buttons";
import { formatDateTime } from "@/lib/format/date";
import { markNotificationsSeen } from "../actions";
import type { RecentNotification } from "../describe";

const filters = {
  all: "Все",
  new: "Непрочитанные",
  purchase: "Покупки",
  shop: "Магазин",
} as const;

type Filter = keyof typeof filters;

const emptyTexts: Record<Filter, string> = {
  all: "Здесь появятся ответы продавцов и новые заказы в вашем магазине.",
  new: "Всё прочитано.",
  purchase: "О ваших покупках уведомлений нет.",
  shop: "О вашем магазине уведомлений нет.",
};

function matches(item: RecentNotification, filter: Filter): boolean {
  if (filter === "all") return true;
  return filter === "new" ? item.isNew : item.about === filter;
}

/** Колокольчик в шапке и окно с последними уведомлениями. */
export function RecentNotifications({ badge }: { badge: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        title="Уведомления"
        data-tour="bell"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={headerButtonStyles}
      >
        <Icon name="bell" />
        <span className="sr-only">Уведомления</span>
        <span className="absolute top-0.5 left-1/2">{badge}</span>
      </button>
      {isOpen && (
        <Modal
          label="Уведомления"
          onClose={() => setIsOpen(false)}
          className="mt-2 mr-2 ml-auto w-[min(100%-1rem,27rem)] rounded-photo bg-background md:mt-16 md:mr-[max(1.5rem,calc((100vw-87rem)/2))]"
        >
          <Panel />
        </Modal>
      )}
    </>
  );
}

type Loaded = RecentNotification[] | "guest" | "failed";

async function load(signal: AbortSignal): Promise<Loaded> {
  const response = await fetch("/api/notifications", { signal });
  if (response.status === 401) return "guest";
  return response.ok ? response.json() : "failed";
}

function Panel() {
  const [loaded, setLoaded] = useState<Loaded>();
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    const request = new AbortController();
    load(request.signal).then(setLoaded, () => {
      if (!request.signal.aborted) setLoaded("failed");
    });
    return () => request.abort();
  }, []);

  const items = Array.isArray(loaded) ? loaded : [];
  const countNew = items.filter(({ isNew }) => isNew).length;
  const shown = items.filter((item) => matches(item, filter));

  function readAll() {
    setLoaded(items.map((item) => ({ ...item, isNew: false })));
    startTransition(() => markNotificationsSeen(new Date(items[0].createdAt)));
  }

  return (
    <div className="flex max-h-[calc(100dvh-1rem)] flex-col md:max-h-[75vh]">
      <div className="flex items-center gap-2 py-2 pr-2 pl-4">
        <h2 className="mr-auto text-lg">Уведомления</h2>
        {countNew > 0 && (
          <button
            type="button"
            onClick={readAll}
            className="min-h-11 px-2 text-base text-primary underline-offset-4 hover:underline"
          >
            Прочитать все
          </button>
        )}
        <CloseButton />
      </div>
      {Array.isArray(loaded) && (
        <div className="px-3 pb-2">
          <TabButtons
            label="Какие уведомления показать"
            value={filter}
            onChange={setFilter}
            items={Object.entries(filters).map(([value, label]) => ({
              value: value as Filter,
              label:
                value === "new" && countNew > 0
                  ? `${label} ${countNew}`
                  : label,
            }))}
          />
        </div>
      )}
      <div className="min-h-44 relative overflow-y-auto overscroll-contain border-t border-border p-2">
        {loaded === undefined && (
          <p role="status" className="p-2 text-muted">
            Загружаем уведомления…
          </p>
        )}
        {loaded === "failed" && (
          <p role="alert" className="p-2 text-muted">
            Уведомления не загрузились. Закройте окно и откройте ещё раз.
          </p>
        )}
        {loaded === "guest" && (
          <div className="flex flex-col items-start gap-4 p-2">
            <p className="text-muted">
              Войдите, и здесь появятся ответы продавцов и новости о ваших
              заказах.
            </p>
            <Link href="/login" className={buttonStyles()}>
              Войти
            </Link>
          </div>
        )}
        {Array.isArray(loaded) && shown.length === 0 && (
          <p className="p-2 text-muted">{emptyTexts[filter]}</p>
        )}
        <ul>
          {shown.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </ul>
      </div>
      {items.length > 0 && (
        <Link
          href="/notifications"
          className="flex min-h-12 items-center justify-center border-t border-border font-medium text-primary transition-colors hover:bg-canvas"
        >
          Открыть все уведомления
        </Link>
      )}
    </div>
  );
}

function Row({ item }: { item: RecentNotification }) {
  const { title, details, href, createdAt, isNew } = item;
  return (
    <li>
      <Link
        href={href}
        className="flex gap-3 rounded-control px-2 py-2.5 transition-colors hover:bg-canvas"
      >
        <span
          aria-hidden="true"
          className={`mt-2 size-2 shrink-0 rounded-full ${isNew ? "bg-primary" : ""}`}
        />
        <span className="min-w-0 flex-1 leading-snug">
          <span className={isNew ? "font-medium" : ""}>
            {isNew && <span className="sr-only">Новое: </span>}
            {title}
          </span>
          <span className="block text-base text-muted wrap-anywhere">
            {details}
          </span>
          <time dateTime={createdAt} className="block text-sm text-muted">
            {formatDateTime(new Date(createdAt))}
          </time>
        </span>
      </Link>
    </li>
  );
}
