import { Suspense } from "react";
import { AdminPage, ListSkeleton } from "@/modules/admin/components/admin-page";
import { FeaturedChoice } from "@/modules/admin/components/featured-choice";
import { EmptyList, ListTools } from "@/modules/admin/components/list-tools";
import { readParams } from "@/modules/admin/params";
import {
  CHOICES_LIMIT,
  listFeaturedChoices,
} from "@/modules/admin/server/featured";
import { requireAdmin } from "@/modules/auth/server/current-user";
import { FEATURED_LIMIT, fullRows } from "@/modules/products/featured";

const path = "/admin/featured";

export default function FeaturedPage(props: PageProps<"/admin/featured">) {
  return (
    <AdminPage
      title="Популярное на главной"
      description="Нажмите на товар, чтобы добавить его или убрать."
    >
      <Suspense fallback={<ListSkeleton />}>
        <Choices {...props} />
      </Suspense>
    </AdminPage>
  );
}

function explain(ready: number): string {
  const shown = fullRows(ready);
  if (shown === 0) return "Раздел появится на главной, когда их будет 4.";
  if (shown === ready) return `На главной видны все ${shown}.`;
  return `На главной видны первые ${shown}: показываем только полные ряды по 4.`;
}

async function Choices({ searchParams }: PageProps<"/admin/featured">) {
  await requireAdmin();
  const params = readParams(await searchParams);
  const products = await listFeaturedChoices(params.q);
  const chosen = products.filter(({ isFeatured }) => isFeatured);
  const ready = chosen.filter(({ isOnSale }) => isOnSale).length;

  return (
    <>
      <p role="status" className="mb-5 rounded-photo bg-tint px-5 py-4">
        <span className="font-semibold text-primary-deep">
          Выбрано {chosen.length} из {FEATURED_LIMIT}.
        </span>{" "}
        {explain(ready)}
      </p>
      <ListTools path={path} params={params} search="Товар или магазин" />
      {products.length === 0 ? (
        <EmptyList params={params} text="Товаров в продаже пока нет." />
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {products.map((product) => (
            <li key={product.id}>
              <FeaturedChoice product={product} />
            </li>
          ))}
        </ul>
      )}
      {products.length === CHOICES_LIMIT && (
        <p className="mt-6 text-muted">
          Показаны первые {CHOICES_LIMIT}. Остальные найдёт поиск.
        </p>
      )}
    </>
  );
}
