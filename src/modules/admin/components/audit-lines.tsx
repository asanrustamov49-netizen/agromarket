import { formatDateTime } from "@/lib/format/date";
import { actionLabels } from "../decisions";
import type { AuditEntry } from "../server/audit";

/** Короткая лента последних решений для обзора. */
export function AuditLines({ entries }: { entries: AuditEntry[] }) {
  return (
    <ul className="panel px-4 md:px-6">
      {entries.map(({ id, action, subject, actor, createdAt }) => (
        <li key={id} className="border-b border-border last:border-b-0 py-3">
          <p className="font-medium">{actionLabels[action]}</p>
          <p className="text-base wrap-anywhere">{subject}</p>
          <p className="text-base text-muted">
            {actor ?? "Сайт"}, {formatDateTime(createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}
