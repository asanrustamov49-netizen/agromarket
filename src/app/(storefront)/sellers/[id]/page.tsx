import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { ListingResults } from "@/modules/catalog/components/listing-results";
import { ProductGridSkeleton } from "@/modules/catalog/components/product-grid";
import { PAGE_SIZE, parseListing } from "@/modules/catalog/listing-params";
import { findSeller, listProducts } from "@/modules/catalog/server/listing";
import { productIdSchema } from "@/modules/products/schemas";

type Props = PageProps<"/sellers/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = productIdSchema.safeParse((await params).id);
  const seller = id.success ? await findSeller(id.data) : undefined;
  if (!seller) notFound();

  const description = `Продукты магазина «${seller.name}», ${seller.region}. Самовывоз, оплата при получении.`;
  return {
    title: `Магазин «${seller.name}»`,
    description,
    alternates: { canonical: `/sellers/${id.data}` },
  };
}

export default function SellerShopPage(props: Props) {
  return (
    <div className="page-width pt-6 md:pt-8">
      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <SellerShop {...props} />
      </Suspense>
    </div>
  );
}

async function SellerShop({ params, searchParams }: Props) {
  const id = productIdSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const { pages } = parseListing(await searchParams);
  const [seller, products] = await Promise.all([
    findSeller(id.data),
    listProducts({ sellerId: id.data, limit: pages * PAGE_SIZE + 1 }),
  ]);
  if (!seller) notFound();

  return (
    <>
      <h1 className="text-3xl wrap-anywhere md:text-5xl">{seller.name}</h1>
      <p className="mt-2 mb-8 text-muted md:mb-12 md:text-xl">
        {seller.region}
      </p>
      <ListingResults
        products={products}
        pages={pages}
        moreHref={`/sellers/${id.data}?pages=${pages + 1}`}
        empty={
          <StatusMessage
            title="Сейчас товаров нет"
            description="Продавец ещё не выставил товар или временно снял его с продажи."
            action={
              <Link href="/catalog" className={buttonStyles()}>
                Все продукты
              </Link>
            }
          />
        }
      />
    </>
  );
}
