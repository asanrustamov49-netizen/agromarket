/** На главной помещается два ряда «Популярного» (D-23). */
export const FEATURED_LIMIT = 8;
const ROW = 4;

/** Только полные ряды: одинокая карточка оставляет пустое место. */
export const fullRows = (count: number): number =>
  Math.min(FEATURED_LIMIT, Math.floor(count / ROW) * ROW);
