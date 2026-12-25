export type Box = { left: number; top: number; width: number; height: number };
type Size = { width: number; height: number };

const GAP = 16;
const EDGE = 12;

const clamp = (value: number, max: number) =>
  Math.max(EDGE, Math.min(value, max));

/** Ставит карточку рядом с подсвеченным местом: сбоку, снизу или сверху. */
export function placeCard(target: Box, card: Size, view: Size) {
  const right = target.left + target.width;
  const bottom = target.top + target.height;
  const maxLeft = view.width - card.width - EDGE;
  const maxTop = view.height - card.height - EDGE;
  const beside = clamp(target.top, maxTop);
  const along = clamp(target.left, maxLeft);

  if (right + GAP <= maxLeft) return { left: right + GAP, top: beside };
  if (target.left - GAP - card.width >= EDGE) {
    return { left: target.left - GAP - card.width, top: beside };
  }
  if (bottom + GAP <= maxTop) return { left: along, top: bottom + GAP };
  if (target.top - GAP - card.height >= EDGE) {
    return { left: along, top: target.top - GAP - card.height };
  }
  // Место занимает почти весь экран: карточка ложится поверх его нижнего края.
  return { left: clamp((view.width - card.width) / 2, maxLeft), top: maxTop };
}
