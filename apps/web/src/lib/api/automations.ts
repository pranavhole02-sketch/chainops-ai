import { apiGet } from "@/lib/api/client";

export function getAutomationRules(workspaceId: string) {
  return apiGet(`/workspaces/${workspaceId}/automation-rules`, [
    {
      id: "automation_incident_summary",
      workspace_id: workspaceId,
      name: "Generate incident summary",
      trigger_type: "incident_opened",
      action_type: "ai_summary_requires_approval",
      enabled: true
    }
  ]);
}

