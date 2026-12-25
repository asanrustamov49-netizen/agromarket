"use client";

import { useEffect } from "react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { StatusMessage } from "@/components/ui/status-message";

type ErrorPageProps = { error: unknown; retry: () => void };

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-width flex flex-1 flex-col justify-center">
      <p className="text-3xl">
        <Logo />
      </p>
      <StatusMessage
        headingLevel="h1"
        title="Страница не загрузилась"
        description="Проверьте интернет и попробуйте ещё раз."
        action={<Button onClick={retry}>Попробовать ещё раз</Button>}
      />
    </main>
  );
}
