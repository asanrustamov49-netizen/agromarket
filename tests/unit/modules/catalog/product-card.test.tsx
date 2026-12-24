import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  ProductCard,
  type ProductCardData,
} from "@/modules/catalog/components/product-card";

const product: ProductCardData = {
  href: "/catalog/kartofel",
  title: "Картофель",
  price: "30.00",
  unit: "кг",
  origin: "Чуйская область",
  imageUrl: "/potato.jpg",
  isAvailable: true,
};

const render = (data: ProductCardData) =>
  renderToStaticMarkup(
    <ProductCard product={data} action={<button>В корзину</button>} />,
  );

test("товар в наличии можно купить", () => {
  const html = render(product);

  expect(html).toContain('href="/catalog/kartofel"');
  expect(html).toContain("В корзину");
  expect(html).not.toContain("Нет в наличии");
});

test("товар без остатка нельзя купить", () => {
  const html = render({ ...product, isAvailable: false });

  expect(html).toContain("Нет в наличии");
  expect(html).not.toContain("В корзину");
});
