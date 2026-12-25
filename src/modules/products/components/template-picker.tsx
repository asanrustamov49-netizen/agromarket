"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { buttonStyles } from "@/components/ui/button";
import { fieldControlStyles } from "@/components/ui/field";
import { categoryPhoto } from "@/modules/categories/photos";
import type { Category } from "@/modules/categories/types";
import type { ProductTemplate } from "../types";

type TemplatePickerProps = {
  categories: Category[];
  templates: ProductTemplate[];
};

const simplify = (text: string) =>
  text.toLowerCase().replaceAll("ё", "е").trim();

const formLink = (values: Record<string, string>) =>
  `/seller/products/new?${new URLSearchParams(values)}`;

export function TemplatePicker({ categories, templates }: TemplatePickerProps) {
  const id = useId();
  const [search, setSearch] = useState("");
  const query = simplify(search);
  const found = templates.filter(({ name }) => simplify(name).includes(query));
  const sections = categories
    .map((category) => ({
      ...category,
      items: found.filter(({ categorySlug }) => categorySlug === category.slug),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <>
      <label htmlFor={id} className="sr-only">
        Найти товар
      </label>
      <input
        id={id}
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Найти, например «мёд»"
        className={fieldControlStyles}
      />
      <div className="mt-8 grid gap-9 md:grid-cols-2 md:gap-x-14 md:gap-y-12">
        {sections.map(({ slug, name, items }) => (
          <section
            key={slug}
            className="grid grid-cols-[auto_minmax(0,1fr)] content-start items-center gap-x-3 gap-y-3 md:gap-x-5"
          >
            <Image
              src={categoryPhoto(slug)}
              alt=""
              width={96}
              height={96}
              className="size-11 rounded-control object-cover md:row-span-2 md:size-24 md:self-start md:rounded-photo"
            />
            <h2 className="text-xl md:text-2xl">{name}</h2>
            <ul className="flex flex-wrap gap-2 max-md:col-span-2">
              {items.map((template) => (
                <li key={template.name}>
                  <Link
                    href={formLink({ template: template.name })}
                    className="flex min-h-11 items-center rounded-control bg-tint px-4 font-medium text-primary-deep transition-colors hover:bg-primary hover:text-white"
                  >
                    {template.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-10 flex flex-col items-start gap-3">
        <p role="status" className="text-muted">
          {found.length === 0
            ? "Такого товара в списке нет, но его можно добавить."
            : "Нет нужного товара?"}
        </p>
        <Link
          href={formLink({ own: search.trim().slice(0, 60) })}
          className={buttonStyles(found.length === 0 ? "primary" : "outline")}
        >
          Написать своё название
        </Link>
      </div>
    </>
  );
}
