import { AiCopilotPanel } from "@/components/ai-copilot-panel";
import { PageHeader } from "@/components/page-header";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function CopilotPage() {
  const workspaceId = await getActiveWorkspaceId();
  return (
    <>
      <PageHeader title="AI Copilot" eyebrow="RAG-powered operations assistant" />
      <div className="grid gap-5 xl:grid-cols-[1fr_0.8fr]">
        <AiCopilotPanel workspaceId={workspaceId} />
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Safety policy</h2>
          <ul className="mt-4 space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
            <li>Observed evidence is separated from hypotheses.</li>
            <li>Trading advice is refused.</li>
            <li>External notifications require approval.</li>
            <li>Model, latency, and token usage are stored with each report.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
