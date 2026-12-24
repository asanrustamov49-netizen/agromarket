import Image from "next/image";
import type { ReactNode } from "react";

const photoUrl = "/images/covers/valley.jpg";

type AuthScreenProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function AuthScreen({ title, description, children }: AuthScreenProps) {
  return (
    <div className="md:grid md:min-h-[calc(100dvh-5rem)] md:grid-cols-2">
      <div className="relative h-36 bg-surface md:h-auto md:overflow-hidden md:rounded-r-cover">
        <Image
          src={photoUrl}
          alt=""
          fill
          preload
          sizes="(min-width: 48rem) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="relative -mt-8 mr-7 rounded-tr-photo bg-background px-4.5 pt-6 md:m-0 md:flex md:flex-col md:justify-center md:px-12 md:py-12">
        <div className="-mr-7 md:mx-auto md:w-full md:max-w-md">
          <h1 className="text-3xl md:text-5xl">{title}</h1>
          {description && (
            <p className="mt-2 text-muted md:text-xl">{description}</p>
          )}
          <div className="mt-7 flex flex-col gap-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export const authLinkStyles =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline";
