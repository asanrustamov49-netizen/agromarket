import { describe, expect, it } from "vitest";
import { productData } from "@/modules/catalog/structured-data";
import type { ProductDetails } from "@/modules/catalog/server/listing";

const siteUrl = new URL("https://example.test");
const product: ProductDetails = {
  id: "p1",
  name: "Мёд",
  photoKey: "honey",
  unit: "kg",
  price: "650.00",
  isAvailable: true,
  region: "Чуйская область",
  description: null,
  stock: "3",
  minOrder: null,
  shop: "Пасека",
  sellerId: "s1",
  category: "Мёд",
  categorySlug: "honey",
  isDemo: false,
};
const types = (data: ReturnType<typeof productData>) =>
  data["@graph"].map((node) => node["@type"]);

describe("данные товара для поиска", () => {
  it("сообщают цену в сомах и наличие", () => {
    const data = productData(product, siteUrl);
    expect(data["@graph"][1]).toMatchObject({
      offers: {
        price: "650.00",
        priceCurrency: "KGS",
        availability: "https://schema.org/InStock",
        url: "https://example.test/product/p1",
      },
    });
  });

  it("закончившийся товар не называют доступным", () => {
    const data = productData({ ...product, isAvailable: false }, siteUrl);
    expect(JSON.stringify(data)).toContain("OutOfStock");
  });

  it("демо-товар не выдают за настоящее предложение", () => {
    expect(types(productData({ ...product, isDemo: true }, siteUrl))).toEqual([
      "BreadcrumbList",
    ]);
  });
});
