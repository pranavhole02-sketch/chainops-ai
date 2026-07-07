import { apiGet, apiPost } from "@/lib/api/client";
import { incidents } from "@/lib/demo-data";
import type { IncidentSummary } from "@/lib/types";

export function getIncidents(workspaceId: string) {
  return apiGet<IncidentSummary[]>(`/workspaces/${workspaceId}/incidents`, incidents);
}

export function getIncident(workspaceId: string, incidentId: string) {
  return apiGet<IncidentSummary & { timeline: Array<{ id: string; event_type: string; message: string }> }>(
    `/workspaces/${workspaceId}/incidents/${incidentId}`,
    { ...(incidents.find((incident) => incident.id === incidentId) ?? incidents[0]), timeline: [] }
  );
}

export function generateRunbook(workspaceId: string, incidentId: string) {
  return apiPost(`/workspaces/${workspaceId}/incidents/${incidentId}/runbook`, {}, {
    workspace_id: workspaceId,
    incident_id: incidentId,
    content: "1. Confirm RPC latency.\n2. Fail over provider.\n3. Notify stakeholders."
  });
}

