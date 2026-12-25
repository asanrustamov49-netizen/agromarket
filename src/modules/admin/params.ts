import { z } from "zod";

/** Строк на странице списка. */
export const PAGE_SIZE = 25;

const paramsSchema = z.object({
  // Нулевой байт база не принимает, поэтому служебные символы убираем.
  q: z
    .string()
    .transform((value) => value.replace(/\p{Cc}/gu, "").trim())
    .pipe(z.string().max(60))
    .catch(""),
  show: z.string().max(20).catch(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export type ListParams = z.infer<typeof paramsSchema>;

/** Адрес может прийти любым: непонятное значение ведёт себя как пустое. */
export const readParams = (raw: Record<string, unknown>): ListParams =>
  paramsSchema.parse(raw);

/** Условие SQL по имени из адреса. Неизвестное имя ничего не отбирает. */
export const pickFilter = (
  filters: Record<string, string>,
  show: string,
): string => (Object.hasOwn(filters, show) ? filters[show] : "true");

export type Page<Row> = { rows: Row[]; hasNext: boolean };

/** Запрос берёт на строку больше, чтобы узнать, есть ли продолжение. */
export const toPage = <Row>(rows: Row[]): Page<Row> => ({
  rows: rows.slice(0, PAGE_SIZE),
  hasNext: rows.length > PAGE_SIZE,
});

export const pageBounds = (page: number) => [
  PAGE_SIZE + 1,
  (page - 1) * PAGE_SIZE,
];
