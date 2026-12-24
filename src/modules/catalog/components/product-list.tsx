import type { ListedProduct } from "../server/listing";
import { units } from "@/modules/products/units";
import { ProductCard } from "./product-card";
import { ProductGrid } from "./product-grid";

export function ProductList({ products }: { products: ListedProduct[] }) {
  return (
    <ProductGrid>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={{
            href: `/product/${product.id}`,
            title: product.name,
            price: product.price,
            unit: units[product.unit].label,
            origin: product.region,
            imageUrl: `/photos/${product.photoKey}`,
            isAvailable: product.isAvailable,
          }}
        />
      ))}
    </ProductGrid>
  );
}
