import Form from "next/form";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { fieldControlStyles } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { TabLinks } from "@/components/ui/tab-links";
import type { ListParams } from "../params";

function hrefOf(path: string, params: Partial<ListParams>): string {
  const query = new URLSearchParams();
  if (params.show) query.set("show", params.show);
  if (params.q) query.set("q", params.q);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

type ListToolsProps = {
  path: string;
  params: ListParams;
  /** Что можно искать: подпись поля. */
  search: string;
  tabs?: { show: string; label: string }[];
};

/** Поиск и переключатель над списком. Всё хранится в адресе. */
export function ListTools({ path, params, search, tabs }: ListToolsProps) {
  const current = tabs?.find(({ show }) => show === params.show) ?? tabs?.[0];

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <Form
        key={params.q}
        action={path}
        role="search"
        className="relative w-full md:max-w-90"
      >
        {params.show && <input type="hidden" name="show" value={params.show} />}
        <input
          type="search"
          name="q"
          aria-label={search}
          placeholder={search}
          defaultValue={params.q}
          maxLength={60}
          className={`${fieldControlStyles} min-h-12! pr-13`}
        />
        <button
          type="submit"
          aria-label="Найти"
          className="absolute inset-y-1 right-1 grid w-11 place-items-center rounded-[0.625rem] text-primary transition-colors hover:bg-tint active:bg-primary active:text-white"
        >
          <Icon name="search" />
        </button>
      </Form>
      {tabs && (
        <TabLinks
          label="Какие показать"
          items={tabs.map(({ show, label }) => ({
            label,
            href: hrefOf(path, { show, q: params.q }),
            current: show === current?.show,
          }))}
        />
      )}
    </div>
  );
}

type PagerProps = { path: string; params: ListParams; hasNext: boolean };

export function Pager({ path, params, hasNext }: PagerProps) {
  const { page } = params;
  if (page === 1 && !hasNext) return null;
  const link = (to: number, label: string) => (
    <Link
      href={hrefOf(path, { ...params, page: to })}
      className={buttonStyles("outline", "compact")}
    >
      {label}
    </Link>
  );

  return (
    <nav aria-label="Страницы" className="mt-5 flex items-center gap-3">
      {page > 1 && link(page - 1, "Назад")}
      <span className="text-muted">Страница {page}</span>
      {hasNext && link(page + 1, "Дальше")}
    </nav>
  );
}

/** Пустой список: объясняет, почему здесь ничего нет. */
export function EmptyList({
  params,
  text,
}: {
  params: ListParams;
  text: string;
}) {
  return (
    <p className="panel px-4 py-8 md:px-6 text-muted">
      {params.q ? `По запросу «${params.q}» ничего не нашлось.` : text}
    </p>
  );
}
