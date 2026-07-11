import { AiCopilotPanel } from "@/components/ai-copilot-panel";
import { IncidentTimeline } from "@/components/incident-timeline";
import { PageHeader } from "@/components/page-header";
import { getIncident } from "@/lib/api/incidents";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function IncidentDetailPage({ params }: { params: Promise<{ incidentId: string }> }) {
  const { incidentId } = await params;
  const workspaceId = await getActiveWorkspaceId();
  const incident = await getIncident(workspaceId, incidentId);
  return (
    <>
      <PageHeader title={incident.title} eyebrow={`${incident.severity} severity`} />
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <IncidentTimeline />
        <AiCopilotPanel workspaceId={workspaceId} />
      </div>
    </>
  );
}
