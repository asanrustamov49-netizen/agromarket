import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
};

/** Сессия проверяется по базе при каждом запросе, поэтому блокировка действует сразу. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // Сначала запрос, потом getAuth(): иначе сборка потребует секреты.
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session || session.user.isBlocked) return null;

  const { id, name, email, role } = session.user;
  return { id, name, email, role };
});

export async function requireUser(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect("/login");
}

/** Посторонним отвечает 404, чтобы не раскрывать служебные разделы. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  return user.role === "admin" ? user : notFound();
}
