import { apiGet } from "@/lib/api/client";
import { learningModules } from "@/lib/demo-data";

export function getLearning(workspaceId: string) {
  return apiGet(`/workspaces/${workspaceId}/learning`, {
    workspace_id: workspaceId,
    modules: learningModules.map((title, index) => ({
      slug: title.toLowerCase().replaceAll(" ", "-"),
      title,
      progress: index < 3 ? 75 : 20
    }))
  });
}

