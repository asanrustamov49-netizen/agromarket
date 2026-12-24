import Image from "next/image";

// Уменьшенная копия: оригинал весит 3 МБ и не успевает загрузиться на сервер.
const coverUrl =
  "https://images.unsplash.com/photo-1632776350300-11016768b521?w=1600&q=65&fm=jpg";

export default function HomePage() {
  return (
    <section className="relative">
      <div className="relative h-64 bg-surface md:h-[min(36rem,72vh)]">
        <Image
          src={coverUrl}
          alt="Прилавок с деревянными ящиками: зелень, морковь, свёкла, редис и капуста"
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="relative -mt-9 mr-7 rounded-tr-photo bg-background pt-5 pl-4.5 md:absolute md:-bottom-px md:left-0 md:m-0 md:rounded-tr-cover md:pt-10 md:pr-14 md:pl-[max(2rem,calc((100%-77.5rem)/2+2rem))]">
        <h1 className="text-[1.9rem] md:max-w-[11em] md:text-6xl">
          Продукты напрямую от фермеров
        </h1>
        <p className="mt-3 max-w-md text-muted md:text-xl">
          Фермеры Кыргызстана и покупатели на одной площадке.
        </p>
        <p className="mt-5 inline-block rounded-control bg-tint px-4 py-2.5 font-medium text-primary-deep">
          Площадка в разработке
        </p>
      </div>
    </section>
  );
}
