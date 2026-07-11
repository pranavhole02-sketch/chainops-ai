import Link from "next/link";

import { IncidentSeverityBadge } from "@/components/incident-severity-badge";
import { PageHeader } from "@/components/page-header";
import { getIncidents } from "@/lib/api/incidents";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function IncidentsPage() {
  const workspaceId = await getActiveWorkspaceId();
  const incidents = await getIncidents(workspaceId);
  return (
    <>
      <PageHeader title="Incident Board" eyebrow="AIOps response" />
      <div className="grid gap-4">
        {incidents.map((incident) => (
          <Link key={incident.id} href={`/app/incidents/${incident.id}`} className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <h2 className="break-words text-base font-semibold">{incident.title}</h2>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{incident.ai_summary}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <IncidentSeverityBadge severity={incident.severity} />
                <span className="rounded border border-neutral-200 px-2 py-1 text-xs capitalize dark:border-neutral-800">{incident.status}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
