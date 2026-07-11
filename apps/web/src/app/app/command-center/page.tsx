import { AiCopilotPanel } from "@/components/ai-copilot-panel";
import { HealthScoreCard } from "@/components/health-score-card";
import { IncidentSeverityBadge } from "@/components/incident-severity-badge";
import { PageHeader } from "@/components/page-header";
import { RiskMeter } from "@/components/risk-meter";
import { WalletActivityChart } from "@/components/wallet-activity-chart";
import { getCommandCenter } from "@/lib/api/workspaces";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function CommandCenterPage() {
  const workspaceId = await getActiveWorkspaceId();
  const snapshot = await getCommandCenter(workspaceId);
  return (
    <>
      <PageHeader title="Command Center" eyebrow="ChainOps AI">
        <div className="grid grid-cols-3 gap-2 rounded-lg border border-line bg-white p-2 text-center text-sm dark:border-neutral-800 dark:bg-neutral-950">
          <div className="min-w-[86px] px-2 py-1">
            <div className="font-semibold tabular-nums">{snapshot.incidents.open}</div>
            <div className="text-xs text-neutral-500">Open</div>
          </div>
          <div className="min-w-[86px] px-2 py-1">
            <div className="font-semibold tabular-nums">{snapshot.incidents.investigating}</div>
            <div className="text-xs text-neutral-500">Investigating</div>
          </div>
          <div className="min-w-[86px] px-2 py-1">
            <div className="font-semibold tabular-nums">{snapshot.incidents.resolved_today}</div>
            <div className="text-xs text-neutral-500">Resolved</div>
          </div>
        </div>
      </PageHeader>
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr_1.2fr]">
        <HealthScoreCard score={snapshot.health_score} />
        <RiskMeter risk={snapshot.wallet_risk} />
        <AiCopilotPanel workspaceId={snapshot.workspace_id} />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
        <WalletActivityChart data={snapshot.metrics} />
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Monitor status</h2>
          <div className="mt-4 space-y-3">
            {snapshot.monitors.map((monitor) => (
              <div key={monitor.name} className="flex items-center justify-between gap-3 rounded border border-neutral-200 p-3 dark:border-neutral-800">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{monitor.name}</p>
                  <p className="text-xs text-neutral-500">p95 {monitor.p95_latency_ms} ms</p>
                </div>
                <IncidentSeverityBadge severity={monitor.status === "healthy" ? "low" : "high"} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
