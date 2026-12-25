import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/modules/auth/server/current-user";
import { listOpenCategories } from "@/modules/categories/server/categories";
import { ProductForm } from "@/modules/products/components/product-form";
import { TemplatePicker } from "@/modules/products/components/template-picker";
import { listTemplates } from "@/modules/products/server/templates";
import { findShop } from "@/modules/sellers/server/shop";

export const metadata: Metadata = { title: "Новый товар" };

type Props = Pick<PageProps<"/seller/products/new">, "searchParams">;

export default function NewProductPage({ searchParams }: Props) {
  return (
    <div className="page-width pt-6 md:pt-8">
      <Suspense fallback={<p className="text-muted">Загружаем список…</p>}>
        <NewProduct searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Шаг хранится в адресе, поэтому кнопка «Назад» возвращает к списку. */
async function NewProduct({ searchParams }: Props) {
  const { id } = await requireUser();
  if (!(await findShop(id))) redirect("/seller");
  const [{ template: templateName, own }, categories, templates] =
    await Promise.all([searchParams, listOpenCategories(), listTemplates()]);
  const template = templates.find(({ name }) => name === templateName);

  if (!template && typeof own !== "string") {
    return (
      <>
        <h1 className="mb-6 text-3xl md:mb-8 md:text-5xl">Что продаёте?</h1>
        <TemplatePicker categories={categories} templates={templates} />
      </>
    );
  }

  return (
    <>
      <div className="mb-5 flex items-baseline justify-between gap-4 md:mb-8 md:justify-start md:gap-8">
        <h1 className="text-3xl md:text-5xl">
          {template?.name ?? "Свой товар"}
        </h1>
        <Link
          href="/seller/products/new"
          className="flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          Другой товар
        </Link>
      </div>
      <ProductForm
        template={template}
        suggestedName={typeof own === "string" ? own.slice(0, 60) : undefined}
        categories={categories}
      />
    </>
  );
}
