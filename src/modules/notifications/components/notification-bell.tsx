import { Suspense } from "react";
import { CountBadge } from "@/components/ui/count-badge";
import { getCurrentUser } from "@/modules/auth/server/current-user";
import { countNewNotifications } from "../server/notifications";
import { RecentNotifications } from "./recent-notifications";

export function NotificationBell() {
  return (
    <RecentNotifications
      badge={
        <Suspense>
          <NewCount />
        </Suspense>
      }
    />
  );
}

async function NewCount() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <CountBadge count={await countNewNotifications(user.id)} label="Новых" />
  );
}
