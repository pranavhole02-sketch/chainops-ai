import { AlertRuleBuilder } from "@/components/alert-rule-builder";
import { IncidentSeverityBadge } from "@/components/incident-severity-badge";
import { PageHeader } from "@/components/page-header";
import { getAlertRules } from "@/lib/api/alerts";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function AlertsPage() {
  const workspaceId = await getActiveWorkspaceId();
  const rules = await getAlertRules(workspaceId);
  return (
    <>
      <PageHeader title="Alert Rules" eyebrow="Email, Telegram, and Discord delivery" />
      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <AlertRuleBuilder />
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Active rules</h2>
          <div className="mt-4 space-y-3">
            {rules.map((rule: { id: string; name: string; severity: "low" | "medium" | "high" | "critical"; channel: string }) => (
              <div key={rule.id} className="flex items-center justify-between gap-3 rounded border border-neutral-200 p-3 dark:border-neutral-800">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{rule.name}</p>
                  <p className="text-xs capitalize text-neutral-500">{rule.channel}</p>
                </div>
                <IncidentSeverityBadge severity={rule.severity} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
