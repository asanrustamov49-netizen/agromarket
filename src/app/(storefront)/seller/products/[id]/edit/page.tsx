import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/modules/auth/server/current-user";
import { DetailsForm } from "@/modules/products/components/details-form";
import { productIdSchema } from "@/modules/products/schemas";
import { findOwnProduct } from "@/modules/products/server/products";
import { findShop } from "@/modules/sellers/server/shop";

export const metadata: Metadata = { title: "Изменить товар" };

type Props = Pick<PageProps<"/seller/products/[id]/edit">, "params">;

export default function EditProductPage({ params }: Props) {
  return (
    <div className="page-width pt-4 md:pt-8">
      <Suspense fallback={<p className="text-muted">Загружаем товар…</p>}>
        <EditProduct params={params} />
      </Suspense>
    </div>
  );
}

async function EditProduct({ params }: Props) {
  const user = await requireUser();
  const shop = await findShop(user.id);
  if (!shop) redirect("/seller");

  const id = productIdSchema.safeParse((await params).id);
  const product = id.success
    ? await findOwnProduct(shop.id, id.data)
    : undefined;
  if (!product) notFound();

  return (
    <>
      <Link
        href={`/seller/products/${product.id}`}
        className="inline-flex min-h-11 items-center font-medium text-primary wrap-anywhere underline-offset-4 hover:underline"
      >
        {product.name}
      </Link>
      <h1 className="mt-1 mb-6 text-3xl md:mb-9 md:text-5xl">Изменить товар</h1>
      <DetailsForm product={product} />
    </>
  );
}
