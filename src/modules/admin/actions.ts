"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/shared/form-state";
import { requireAdmin } from "@/modules/auth/server/current-user";
import { moveOrder } from "@/modules/orders/server/move-order";
import { overrideReasons } from "@/modules/orders/statuses";
import { FEATURED_LIMIT } from "@/modules/products/featured";
import { decisions, type Decision } from "./decisions";
import { decide } from "./server/decide";

const failed = (message: string): FormState => ({
  errors: { decision: [message] },
});

export async function submitDecision(
  decision: Decision,
  subjectId: string,
): Promise<FormState> {
  const { id } = await requireAdmin();
  const name = z.enum(decisions).parse(decision);
  const done = await decide(id, name, z.uuid().parse(subjectId));
  refresh();
  if (done) return { saved: true };
  return failed(
    name === "product.featured"
      ? `На главной уже ${FEATURED_LIMIT} товаров. Сначала уберите один.`
      : "Не получилось: состояние уже изменилось.",
  );
}

const reasonSchema = z.enum(
  Object.keys(overrideReasons) as (keyof typeof overrideReasons)[],
);

export async function overrideOrder(
  partId: string,
  reason: string,
): Promise<FormState> {
  const { id } = await requireAdmin();
  const key = reasonSchema.safeParse(reason);
  if (!key.success) return { errors: { reason: ["Выберите причину"] } };
  const done = await moveOrder(
    id,
    z.uuid().parse(partId),
    "override",
    overrideReasons[key.data],
  );
  refresh();
  return done ? { saved: true } : failed("Заказ уже завершён или отменён.");
}
