import type { ReactNode } from "react";

type AuthScreenProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function AuthScreen({ title, description, children }: AuthScreenProps) {
  return (
    <div className="mx-auto w-full max-w-md px-4.5 pt-6 pb-8 md:pt-14">
      <h1 className="text-3xl md:text-4xl">{title}</h1>
      {description && <p className="mt-2 text-muted">{description}</p>}
      <div className="mt-7 flex flex-col gap-6">{children}</div>
    </div>
  );
}

export const authLinkStyles =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline";
