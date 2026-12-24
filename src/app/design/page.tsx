import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";
import { TextField } from "@/components/ui/text-field";
import type { NavigationItem } from "@/config/navigation";
import {
  ProductCard,
  type ProductCardData,
} from "@/modules/catalog/components/product-card";
import {
  ProductGrid,
  ProductGridSkeleton,
} from "@/modules/catalog/components/product-grid";

export const metadata: Metadata = { title: "Витрина компонентов" };

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=640&q=70&fm=jpg`;

const sampleNavigation: NavigationItem[] = [
  { href: "/", label: "Главная", icon: "home" },
  { href: "/design", label: "Каталог", icon: "catalog" },
  { href: "/design?cart", label: "Корзина", icon: "cart" },
  { href: "/design?account", label: "Войти", icon: "account" },
];

const sampleProducts: ProductCardData[] = [
  {
    href: "/design",
    title: "Картофель",
    price: "30.00",
    unit: "кг",
    origin: "Чуйская область",
    imageUrl: photo("1518977676601-b53f82aba655"),
    isAvailable: true,
  },
  {
    href: "/design",
    title: "Яблоки",
    price: "80.00",
    unit: "кг",
    origin: "Иссык-Кульская область",
    imageUrl: photo("1602036907566-4070390a1075"),
    isAvailable: true,
  },
  {
    href: "/design",
    title: "Рис, мешок 25 кг",
    price: "3250.00",
    unit: "мешок",
    origin: "Ошская область",
    imageUrl: photo("1586201375761-83865001e31c"),
    isAvailable: true,
  },
  {
    href: "/design",
    title: "Томаты",
    price: "90.00",
    unit: "кг",
    origin: "Чуйская область",
    imageUrl: photo("1582284540020-8acbe03f4924"),
    isAvailable: false,
  },
];

/** Все компоненты на вымышленных данных. Открывается только при разработке. */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <SiteHeader items={sampleNavigation} />
      <main className="page-width flex flex-1 flex-col gap-14 py-6">
        <div>
          <h1 className="text-3xl md:text-5xl">Витрина компонентов</h1>
          <p className="mt-3 text-muted">
            Товары и цены вымышлены, кнопки ничего не делают.
          </p>
        </div>

        <section>
          <h2 className="mb-6 text-2xl md:text-4xl">Карточки товара</h2>
          <ProductGrid>
            {sampleProducts.map((product) => (
              <ProductCard
                key={product.title}
                product={product}
                action={
                  <Button
                    variant="soft"
                    aria-label={`В корзину: ${product.title}`}
                  >
                    В корзину
                  </Button>
                }
              />
            ))}
          </ProductGrid>
        </section>

        <section>
          <h2 className="mb-6 text-2xl md:text-4xl">Загрузка</h2>
          <ProductGridSkeleton />
        </section>

        <section>
          <h2 className="mb-6 text-2xl md:text-4xl">Кнопки</h2>
          <div className="flex flex-wrap gap-3">
            <Button>Основная</Button>
            <Button variant="soft">Дополнительная</Button>
            <Button variant="outline">С рамкой</Button>
            <Button pending>Сохраняем…</Button>
          </div>
        </section>

        <section className="max-w-md">
          <h2 className="mb-6 text-2xl md:text-4xl">Поля ввода</h2>
          <div className="flex flex-col gap-5">
            <TextField label="Имя" hint="Его увидит продавец" />
            <TextField
              label="Email"
              type="email"
              defaultValue="aibek@"
              error="Допишите адрес после знака @"
            />
          </div>
        </section>

        <section>
          <StatusMessage
            title="Ничего не нашли"
            description="Проверьте слово или посмотрите все товары."
            action={<Button>Показать все товары</Button>}
          />
        </section>
      </main>
      <SiteFooter />
      <MobileTabBar items={sampleNavigation} />
    </>
  );
}
