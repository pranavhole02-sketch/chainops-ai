export function workspaceEventsUrl(workspaceId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
  return `${baseUrl}/events/workspaces/${workspaceId}`;
}

