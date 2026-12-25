import { CountBadge } from "@/components/ui/count-badge";
import { requireAdmin } from "@/modules/auth/server/current-user";
import { countCases } from "../server/overview";

export async function CasesBadge() {
  await requireAdmin();
  return <CountBadge count={await countCases()} label="Ждут решения" />;
}
