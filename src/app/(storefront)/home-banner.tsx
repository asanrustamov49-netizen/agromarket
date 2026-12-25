import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { catalogHref } from "@/modules/catalog/listing-params";

/** Подпись стоит в белом вырезе, как ценник на фото товара. */
export function Banner() {
  return (
    <section aria-labelledby="banner" className="page-width pt-8 md:pt-12">
      <div className="relative overflow-hidden rounded-cover bg-background">
        <div className="relative aspect-5/3 md:aspect-auto md:h-112">
          <Image
            src="/images/covers/valley.jpg"
            alt="Горная долина с рекой, елями и снежными вершинами"
            fill
            sizes="(min-width: 1440px) 1392px, 100vw"
            className="object-cover object-[50%_48%]"
          />
        </div>
        <div className="bg-background p-5 md:absolute md:bottom-0 md:left-0 md:max-w-md md:rounded-tr-cover md:pt-7 md:pr-9 md:pb-8 md:pl-8">
          <h2 id="banner" className="text-3xl md:text-[2.25rem]">
            Вкус гор и долин
          </h2>
          <p className="mt-2 mb-5 text-muted">
            Мёд, орехи и сухофрукты прямо от фермеров Кыргызстана.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={catalogHref({ category: "honey" })}
              className={buttonStyles()}
            >
              Выбрать мёд
            </Link>
            <Link
              href={catalogHref({ category: "nuts" })}
              className={buttonStyles("outline")}
            >
              Орехи и сухофрукты
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
