import { getCurrentSession } from "@/lib/api/auth";

export const fallbackWorkspaceId = "workspace-primary";

export async function getActiveWorkspaceId() {
  try {
    const session = await getCurrentSession();
    return session.workspace_id || fallbackWorkspaceId;
  } catch {
    return fallbackWorkspaceId;
  }
}
