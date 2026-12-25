export const sorts = {
  new: "Новые",
  cheap: "Дешевле",
  expensive: "Дороже",
} as const;

export type Sort = keyof typeof sorts;

/** Готовые границы: выбрать быстрее, чем вводить «от» и «до». */
export const priceBands = {
  low: { label: "До 50 сом", from: 0, to: 50 },
  middle: { label: "50–150 сом", from: 50, to: 150 },
  high: { label: "150–500 сом", from: 150, to: 500 },
  top: { label: "От 500 сом", from: 500, to: null },
} as const;

export type PriceBand = keyof typeof priceBands;

/** Поиск, фильтры и страница хранятся в адресе: выдачу можно переслать. */
export type ListingParams = {
  search: string;
  category: string;
  region: string;
  price: PriceBand | "";
  inStock: boolean;
  sort: Sort;
  pages: number;
};

type RawParams = Record<string, string | string[] | undefined>;

export const PAGE_SIZE = 24;
export const MAX_PAGES = 20;

/** Служебные символы убираем: нулевой байт база не принимает и отвечает ошибкой. */
const single = (value: string | string[] | undefined) =>
  typeof value === "string"
    ? value
        .replace(/\p{Cc}/gu, "")
        .trim()
        .slice(0, 60)
    : "";

const isSort = (value: string): value is Sort => Object.hasOwn(sorts, value);

export const isPriceBand = (value: string): value is PriceBand =>
  Object.hasOwn(priceBands, value);

export function parseListing(raw: RawParams): ListingParams {
  const sort = single(raw.sort);
  const price = single(raw.price);
  const pages = Number.parseInt(single(raw.pages), 10) || 1;

  return {
    search: single(raw.search),
    category: single(raw.category),
    region: single(raw.region),
    price: isPriceBand(price) ? price : "",
    inStock: single(raw.stock) === "1",
    sort: isSort(sort) ? sort : "new",
    pages: Math.min(Math.max(pages, 1), MAX_PAGES),
  };
}

/** Адрес каталога без значений по умолчанию. */
export function catalogHref({
  search,
  category,
  region,
  price,
  inStock,
  sort,
  pages,
}: Partial<ListingParams>): string {
  const query = new URLSearchParams({
    ...(search && { search }),
    ...(category && { category }),
    ...(region && { region }),
    ...(price && { price }),
    ...(inStock && { stock: "1" }),
    ...(sort && sort !== "new" && { sort }),
    ...(pages && pages > 1 && { pages: String(pages) }),
  }).toString();
  return query ? `/catalog?${query}` : "/catalog";
}
