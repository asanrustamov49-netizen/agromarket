"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { CloseButton } from "@/components/ui/close-button";
import { Modal } from "@/components/ui/modal";
import { placeCard, type Box } from "./place-card";
import { markDone } from "./progress";
import { isOnPage, type Tour, type TourStep } from "./tours";

const LOOK_EVERY = 100;
/** Части страницы приходят по очереди: ждём опоздавшие после первой найденной. */
const WAIT_REST = 1500;
const GIVE_UP = 10_000;
const PADDING = 6;

/** Одинаковая метка есть у меню телефона и компьютера: нужна видимая. */
function findTarget({ target }: TourStep): Element | undefined {
  return [...document.querySelectorAll(`[data-tour="${target}"]`)].find(
    (element) => {
      const { width, height } = element.getBoundingClientRect();
      return width > 0 && height > 0;
    },
  );
}

function show(element: Element) {
  const isPinned = element.closest("header, nav") !== null;
  if (isPinned) window.scrollTo({ top: 0, behavior: "instant" });
  else element.scrollIntoView({ block: "center", behavior: "instant" });
}

/** Рамка с отступом, не выходящая за экран. */
function measure(element: Element): Box {
  const rect = element.getBoundingClientRect();
  const left = Math.max(rect.left - PADDING, 4);
  const top = Math.max(rect.top - PADDING, 4);
  const right = Math.min(rect.right + PADDING, document.body.clientWidth - 4);
  const bottom = Math.min(rect.bottom + PADDING, innerHeight - 4);
  return { left, top, width: right - left, height: bottom - top };
}

type TourRunnerProps = { tour: Tour; pathname: string; onClose: () => void };

/** Затемняет страницу и по шагам подсвечивает на ней места тура. */
export function TourRunner({ tour, pathname, onClose }: TourRunnerProps) {
  const [steps, setSteps] = useState<TourStep[]>();
  const [index, setIndex] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const isHere = isOnPage(tour, pathname);
  const isGuest = pathname === "/login";

  useEffect(() => {
    if (steps || isGuest) return;
    const startedAt = Date.now();
    let foundAt = 0;
    const timer = setInterval(() => {
      const now = Date.now();
      const found = isHere ? tour.steps.filter((step) => findTarget(step)) : [];
      if (found.length > 0) foundAt ||= now;
      if (
        found.length === tour.steps.length ||
        (foundAt && now - foundAt > WAIT_REST)
      ) {
        setSteps(found);
      } else if (now - startedAt > GIVE_UP) {
        clearInterval(timer);
        setHasFailed(true);
      }
    }, LOOK_EVERY);
    return () => clearInterval(timer);
  }, [tour, steps, isHere, isGuest]);

  // Кнопка «Назад» в браузере уводит со страницы тура: показывать больше нечего.
  if (steps && !isHere) return <Leave onLeave={onClose} />;

  const isLast = steps !== undefined && index === steps.length - 1;

  function move(event: KeyboardEvent) {
    if (!steps) return;
    if (event.key === "ArrowRight" && !isLast) setIndex(index + 1);
    if (event.key === "ArrowLeft" && index > 0) setIndex(index - 1);
  }

  return (
    <Modal
      label={`Тур «${tour.title}»`}
      onClose={onClose}
      closeOnOutside={false}
      className="tour h-dvh w-screen overflow-hidden bg-transparent"
    >
      <div onKeyDown={move}>
        {steps ? (
          <Spotlight
            step={steps[index]}
            index={index}
            count={steps.length}
            onBack={() => setIndex(index - 1)}
            onNext={() => setIndex(index + 1)}
            onFinish={() => markDone(tour.id)}
          />
        ) : (
          <Waiting
            text={
              isGuest
                ? "Для этого тура нужно войти. После входа откройте путеводитель ещё раз."
                : hasFailed
                  ? "Страница не ответила. Закройте тур и запустите его ещё раз."
                  : "Открываем нужную страницу…"
            }
          />
        )}
      </div>
    </Modal>
  );
}

function Leave({ onLeave }: { onLeave: () => void }) {
  useEffect(onLeave, [onLeave]);
  return null;
}

function Waiting({ text }: { text: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[rgb(10_24_40/62%)] p-4">
      <div className="flex max-w-sm items-center gap-2 rounded-photo bg-background py-2 pr-2 pl-5">
        <p role="status">{text}</p>
        <CloseButton />
      </div>
    </div>
  );
}

type SpotlightProps = {
  step: TourStep;
  index: number;
  count: number;
  onBack: () => void;
  onNext: () => void;
  onFinish: () => void;
};

const isSame = (a: Box, b: Box) =>
  a.left === b.left &&
  a.top === b.top &&
  a.width === b.width &&
  a.height === b.height;

function Spotlight({
  step,
  index,
  count,
  onBack,
  onNext,
  onFinish,
}: SpotlightProps) {
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const [place, setPlace] = useState<{ box: Box; left: number; top: number }>();
  const isLast = index === count - 1;

  const follow = useCallback(() => {
    const target = findTarget(step);
    if (!target || !card.current) return;
    const box = measure(target);
    const { offsetWidth: width, offsetHeight: height } = card.current;
    const spot = placeCard(
      box,
      { width, height },
      { width: document.body.clientWidth, height: innerHeight },
    );
    setPlace((old) =>
      old &&
      isSame(old.box, box) &&
      old.left === spot.left &&
      old.top === spot.top
        ? old
        : { box, ...spot },
    );
  }, [step]);

  // Картинки догружаются, экран поворачивают: рамка следует за местом.
  useEffect(() => {
    const target = findTarget(step);
    if (target) show(target);
    next.current?.focus();
    let frame = requestAnimationFrame(function tick() {
      follow();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [step, follow]);

  return (
    <>
      {place && (
        <div
          aria-hidden="true"
          className="spotlight absolute rounded-photo outline-2 outline-accent"
          style={{
            top: place.box.top,
            left: place.box.left,
            right: `calc(100% - ${place.box.left + place.box.width}px)`,
            bottom: `calc(100% - ${place.box.top + place.box.height}px)`,
          }}
        />
      )}
      <div
        ref={card}
        className={`absolute top-0 left-0 w-[min(100vw-2.5rem,21rem)] rounded-photo bg-background p-4 ${place ? "tour-card" : "invisible"}`}
        style={{
          transform: place && `translate(${place.left}px, ${place.top}px)`,
        }}
      >
        <div aria-live="polite">
          <p className="text-sm text-muted">
            Шаг {index + 1} из {count}
          </p>
          <h2 className="mt-0.5 text-lg">{step.title}</h2>
          <p className="mt-1.5 text-base text-muted">{step.text}</p>
        </div>
        <div aria-hidden="true" className="mt-4 flex gap-1.5">
          {Array.from({ length: count }, (_, dot) => (
            <span
              key={dot}
              className={`h-1 flex-1 rounded-full transition-colors ${dot <= index ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="mr-auto -ml-3">
            {!isLast && (
              <Button variant="quiet" size="compact" data-close>
                Пропустить
              </Button>
            )}
          </span>
          {index > 0 && (
            <Button variant="outline" size="compact" onClick={onBack}>
              Назад
            </Button>
          )}
          {/* Один и тот же элемент: фокус не теряется на последнем шаге. */}
          <Button
            ref={next}
            size="compact"
            data-close={isLast ? "" : undefined}
            onClick={isLast ? onFinish : onNext}
          >
            {isLast ? "Готово" : "Далее"}
          </Button>
        </div>
      </div>
    </>
  );
}
