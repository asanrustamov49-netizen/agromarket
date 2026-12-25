"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/modules/auth/server/current-user";
import { markSeen } from "./server/notifications";

export async function markNotificationsSeen(until: Date): Promise<void> {
  const { id } = await requireUser();
  await markSeen(id, z.date().parse(until));
  // Число у колокольчика должно погаснуть.
  refresh();
}
