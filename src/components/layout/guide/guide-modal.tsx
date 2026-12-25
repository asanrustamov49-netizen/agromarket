"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CloseButton } from "@/components/ui/close-button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Question } from "@/components/ui/question";
import { TabButtons } from "@/components/ui/tab-buttons";
import { formatCount } from "@/lib/format/plural";
import { useDoneTours } from "./progress";
import { questions } from "./questions";
import { isOnPage, tours, type Tour } from "./tours";

const shortcuts = [
  { keys: ["Ctrl", "K"], text: "Открыть поиск" },
  { keys: ["F1"], text: "Открыть путеводитель" },
  { keys: ["↑", "↓"], text: "Выбрать подсказку в поиске" },
  { keys: ["←", "→"], text: "Предыдущий и следующий шаг тура" },
  { keys: ["Esc"], text: "Закрыть окно или тур" },
];

type GuideModalProps = {
  pathname: string;
  onStart: (tour: Tour) => void;
  onClose: () => void;
};

export function GuideModal({ pathname, onStart, onClose }: GuideModalProps) {
  const [tab, setTab] = useState<"tours" | "questions" | "keys">("tours");
  const done = useDoneTours();
  const doneCount = tours.filter(({ id }) => done.includes(id)).length;

  return (
    <Modal
      label="Путеводитель по AgroMarket"
      onClose={onClose}
      className="mx-auto mt-2 w-[min(100%-1rem,52rem)] rounded-photo bg-background md:mt-[9vh]"
    >
      <div className="flex max-h-[calc(100dvh-1rem)] flex-col md:max-h-[82vh]">
        <div className="flex items-start gap-3 py-3 pr-2 pl-4 md:pl-6">
          <div className="mr-auto pt-1.5">
            <h2 className="text-xl">Путеводитель по AgroMarket</h2>
            <p className="mt-0.5 text-base text-muted">
              Пройдено туров: {doneCount} из {tours.length}
            </p>
          </div>
          <CloseButton />
        </div>
        <div className="px-3 pb-3 md:px-6">
          <TabButtons
            label="Разделы путеводителя"
            value={tab}
            onChange={setTab}
            items={[
              { value: "tours", label: "Туры" },
              { value: "questions", label: "Вопросы" },
              // На телефоне клавиш нет.
              {
                value: "keys",
                label: "Горячие клавиши",
                className: "pointer-coarse:hidden",
              },
            ]}
          />
        </div>
        <div className="min-h-72 relative overflow-y-auto overscroll-contain border-t border-border p-3 md:px-6 md:py-5">
          {tab === "tours" && (
            <Tours pathname={pathname} done={done} onStart={onStart} />
          )}
          {tab === "questions" &&
            questions.map(({ title, text }) => (
              <Question key={title} title={title}>
                {text}
              </Question>
            ))}
          {tab === "keys" && <Shortcuts />}
        </div>
      </div>
    </Modal>
  );
}

type ToursProps = Pick<GuideModalProps, "pathname" | "onStart"> & {
  done: string[];
};

/** Первым стоит тур по открытой странице. */
function Tours({ pathname, done, onStart }: ToursProps) {
  const here = tours.find((tour) => isOnPage(tour, pathname));
  const rest = tours.filter((tour) => tour !== here);

  return (
    <>
      {here && (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-control bg-tint p-4">
          <div className="min-w-0 flex-1 basis-56">
            <p className="text-sm text-muted">Тур по этой странице</p>
            <h3 className="font-medium">{here.title}</h3>
          </div>
          <Button data-close onClick={() => onStart(here)}>
            Запустить тур
          </Button>
        </div>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {rest.map((tour) => (
          <li
            key={tour.id}
            className="flex flex-col rounded-control border border-border p-4"
          >
            <div className="flex items-start gap-3">
              <span className="text-primary">
                <Icon name={tour.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium">{tour.title}</h3>
                <p className="text-base text-muted">{tour.text}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {done.includes(tour.id)
                  ? "Пройден"
                  : tour.needsLogin
                    ? "Нужен вход"
                    : formatCount(tour.steps.length, ["шаг", "шага", "шагов"])}
              </p>
              <Button
                variant="outline"
                size="compact"
                data-close
                aria-label={`Запустить тур «${tour.title}»`}
                onClick={() => onStart(tour)}
              >
                Запустить тур
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Shortcuts() {
  return (
    <dl>
      {shortcuts.map(({ keys, text }) => (
        <div
          key={text}
          className="flex min-h-12 items-center justify-between gap-4 border-b border-border last:border-b-0"
        >
          <dt>{text}</dt>
          <dd className="flex gap-1">
            {keys.map((key) => (
              <kbd
                key={key}
                className="rounded-md border border-border bg-canvas px-2 py-0.5 font-sans text-sm"
              >
                {key}
              </kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
