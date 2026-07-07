import { apiPost } from "@/lib/api/client";

export function askCopilot(workspaceId: string, message: string) {
  return apiPost(`/workspaces/${workspaceId}/copilot/chat`, { message }, {
    workspace_id: workspaceId,
    content:
      "Observed evidence: demo telemetry shows elevated RPC latency.\n\nAI hypothesis: provider degradation is the likely cause.",
    refused: false,
    model: "demo-safe-local",
    sources: [{ title: "Demo incident telemetry", snippet: "RPC p95 latency reached 2240 ms." }]
  });
}

