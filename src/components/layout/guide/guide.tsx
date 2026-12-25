"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { headerButtonStyles } from "@/components/ui/header-button";
import { Icon } from "@/components/ui/icon";
import { GuideModal } from "./guide-modal";
import { TourRunner } from "./tour-runner";
import { isOnPage, type Tour } from "./tours";

/** Кнопка путеводителя в шапке, его окно и запущенный тур. */
export function Guide() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        title="Путеводитель"
        data-tour="guide"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={headerButtonStyles}
      >
        <Icon name="guide" />
        <span className="sr-only">Путеводитель по сайту</span>
      </button>
      <Suspense>
        <GuideContent isOpen={isOpen} setIsOpen={setIsOpen} />
      </Suspense>
    </>
  );
}

type GuideContentProps = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

const isTyping = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest("input, textarea, select, [contenteditable]") !== null;

function GuideContent({ isOpen, setIsOpen }: GuideContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [tour, setTour] = useState<Tour>();

  useEffect(() => {
    function openByKey(event: KeyboardEvent) {
      if (event.key !== "F1" || isTyping(event.target)) return;
      event.preventDefault();
      if (!document.querySelector("dialog[open]")) setIsOpen(true);
    }
    document.addEventListener("keydown", openByKey);
    return () => document.removeEventListener("keydown", openByKey);
  }, [setIsOpen]);

  async function start(next: Tour) {
    setIsOpen(false);
    setTour(next);
    if (isOnPage(next, pathname)) return;
    router.push(next.page === "/product" ? await findProductPage() : next.page);
  }

  return (
    <>
      {isOpen && (
        <GuideModal
          pathname={pathname}
          onStart={start}
          onClose={() => setIsOpen(false)}
        />
      )}
      {tour && (
        <TourRunner
          key={tour.id}
          tour={tour}
          pathname={pathname}
          onClose={() => setTour(undefined)}
        />
      )}
    </>
  );
}

/** Если товар не нашёлся, тур начнётся с каталога и подскажет, что делать. */
async function findProductPage(): Promise<string> {
  try {
    const response = await fetch("/api/search");
    const { products } = await response.json();
    return products[0] ? `/product/${products[0].id}` : "/catalog";
  } catch {
    return "/catalog";
  }
}
