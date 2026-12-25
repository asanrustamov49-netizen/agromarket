import { getCurrentUser } from "@/modules/auth/server/current-user";
import { toRecent } from "@/modules/notifications/describe";
import { listNotifications } from "@/modules/notifications/server/notifications";

/** Гость получает 401, и окно предлагает войти. */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const user = await getCurrentUser();
  if (!user) return Response.json(null, { status: 401, headers });

  const items = await listNotifications(user.id);
  return Response.json(items.map(toRecent), { headers });
}
