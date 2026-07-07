import { apiGet } from "@/lib/api/client";
import { commandCenterSnapshot } from "@/lib/demo-data";
import type { CommandCenterSnapshot } from "@/lib/types";

export function getCommandCenter(workspaceId: string) {
  return apiGet<CommandCenterSnapshot>(`/workspaces/${workspaceId}/command-center`, commandCenterSnapshot);
}

export function getUsage(workspaceId: string) {
  return apiGet(`/workspaces/${workspaceId}/usage`, {
    workspace_id: workspaceId,
    plan: "pro",
    usage: { wallets: 2, monitors: 3, ai_requests: 37, documents: 4 },
    limits: { wallets: 10, monitors: 5, ai_requests: 250, documents: 25 }
  });
}

