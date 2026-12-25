import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { formatCount } from "@/lib/format/plural";
import { requireUser } from "@/modules/auth/server/current-user";
import { ProductGridSkeleton } from "@/modules/catalog/components/product-grid";
import { ProductList } from "@/modules/catalog/components/product-list";
import { ProductShelf } from "@/modules/catalog/components/product-shelf";
import { HeartButton } from "@/modules/favorites/components/heart-button";
import { listFavorites } from "@/modules/favorites/server/favorites";

export const metadata: Metadata = { title: "Избранное" };

export default function FavoritesPage() {
  return (
    <div className="page-width pt-6 md:pt-8">
      <h1 className="text-3xl md:text-5xl">Избранное</h1>
      <Suspense
        fallback={
          <div className="pt-6">
            <ProductGridSkeleton />
          </div>
        }
      >
        <Favorites />
      </Suspense>
    </div>
  );
}

async function Favorites() {
  const { id } = await requireUser();
  const products = await listFavorites(id);

  return (
    <>
      {products.length === 0 ? (
        <StatusMessage
          title="В избранном пусто"
          description="Нажмите на сердце на фото товара, и он сохранится здесь."
          action={
            <Link href="/catalog" className={buttonStyles()}>
              Открыть каталог
            </Link>
          }
        />
      ) : (
        <>
          <p className="mt-1 mb-5 text-muted">
            {formatCount(products.length, ["товар", "товара", "товаров"])}.
            Нажмите на сердце, чтобы убрать.
          </p>
          <ProductList
            products={products}
            cornerOf={({ id }) => <HeartButton productId={id} isFavorite />}
          />
        </>
      )}
      {products.length <= 4 && (
        <ProductShelf
          title="Посмотрите ещё"
          exclude={products.map((product) => product.id)}
        />
      )}
    </>
  );
}
