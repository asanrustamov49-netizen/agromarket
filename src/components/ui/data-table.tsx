import type { ReactNode } from "react";

type Column = {
  label: string;
  /** Числа и кнопки стоят у правого края. */
  align?: "end";
  /** На телефоне подпись столбца повторяется рядом со значением. */
  labelOnPhone?: boolean;
  className?: string;
};

type DataTableProps = {
  caption: string;
  columns: Column[];
  rows: { key: string; cells: ReactNode[] }[];
};

/**
 * Таблица, которая на телефоне складывается в строки. Роли указаны явно:
 * без них смена `display` отнимает у таблицы смысл в программах чтения.
 */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <div className="panel px-4 md:px-6">
      <table role="table" className="w-full max-md:block">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="max-md:sr-only">
          <tr role="row" className="border-b border-border">
            {columns.map(({ label, align, className = "" }) => (
              <th
                key={label}
                role="columnheader"
                scope="col"
                className={`px-3 py-2.5 text-base font-normal text-muted first:pl-0 last:pr-0 ${align ? "text-right" : "text-left"} ${className}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-md:block">
          {rows.map(({ key, cells }) => (
            <tr
              key={key}
              role="row"
              className="border-b border-border transition-colors last:border-b-0 max-md:flex max-md:flex-col max-md:gap-1.5 max-md:py-4 md:hover:bg-surface"
            >
              {cells.map((cell, index) => {
                const { label, align, labelOnPhone } = columns[index];
                return (
                  <td
                    key={label}
                    role="cell"
                    className={`align-middle empty:hidden md:px-3 md:py-3 md:empty:table-cell md:first:pl-0 md:last:pr-0 ${align ? "md:text-right" : ""}`}
                  >
                    {labelOnPhone && (
                      <span aria-hidden className="text-muted md:hidden">
                        {label}:{" "}
                      </span>
                    )}
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
