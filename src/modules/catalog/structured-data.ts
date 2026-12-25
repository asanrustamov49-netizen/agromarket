import { photoUrl } from "@/modules/products/photo-url";
import { catalogHref } from "./listing-params";
import type { ProductDetails } from "./server/listing";

type Crumb = { name: string; path: string };

/** Путь «Каталог, категория, товар» вместо голого адреса в результатах поиска. */
export function breadcrumbs(crumbs: Crumb[], siteUrl: URL) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, siteUrl).href,
    })),
  };
}

/**
 * Цену и наличие сообщаем только о настоящих товарах: демо-товар в поиске
 * выглядел бы как предложение, которое нельзя купить.
 */
export function productData(product: ProductDetails, siteUrl: URL) {
  const { id, name, category, categorySlug } = product;
  const path = breadcrumbs(
    [
      { name: "Каталог", path: "/catalog" },
      { name: category, path: catalogHref({ category: categorySlug }) },
      { name, path: `/product/${id}` },
    ],
    siteUrl,
  );
  if (product.isDemo) return { "@graph": [path] };

  return {
    "@graph": [
      path,
      {
        "@type": "Product",
        name,
        category,
        image: new URL(photoUrl(product.photoKey), siteUrl).href,
        ...(product.description && { description: product.description }),
        offers: {
          "@type": "Offer",
          url: new URL(`/product/${id}`, siteUrl).href,
          price: product.price,
          priceCurrency: "KGS",
          availability: `https://schema.org/${product.isAvailable ? "InStock" : "OutOfStock"}`,
          seller: { "@type": "Organization", name: product.shop },
        },
      },
    ],
  };
}
