import type { ReactNode } from "react";
import type { ListedProduct } from "../server/listing";
import { units } from "@/modules/products/units";
import { ProductCard } from "./product-card";
import { photoUrl } from "@/modules/products/photo-url";
import { ProductGrid } from "./product-grid";

type ProductListProps = {
  products: ListedProduct[];
  /** Сколько первых фото видно сразу, без прокрутки. */
  eagerCount?: number;
  /** Кнопка в углу фото каждого товара. */
  cornerOf?: (product: ListedProduct) => ReactNode;
};

export function ProductList({
  products,
  eagerCount = 0,
  cornerOf,
}: ProductListProps) {
  return (
    <ProductGrid>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          isFirstScreen={index < eagerCount}
          corner={cornerOf?.(product)}
          product={{
            href: `/product/${product.id}`,
            title: product.name,
            price: product.price,
            unit: units[product.unit].label,
            origin: product.region,
            imageUrl: photoUrl(product.photoKey),
            isAvailable: product.isAvailable,
          }}
        />
      ))}
    </ProductGrid>
  );
}
