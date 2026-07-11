import { AutomationRuleBuilder } from "@/components/automation-rule-builder";
import { PageHeader } from "@/components/page-header";
import { getAutomationRules } from "@/lib/api/automations";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function AutomationsPage() {
  const workspaceId = await getActiveWorkspaceId();
  const rules = await getAutomationRules(workspaceId);
  return (
    <>
      <PageHeader title="Automation Builder" eyebrow="Approval-safe response workflows" />
      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <AutomationRuleBuilder />
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="text-base font-semibold">Active automations</h2>
          <div className="mt-4 space-y-3">
            {rules.map((rule: { id: string; name: string; trigger_type: string; action_type: string; enabled: boolean }) => (
              <div key={rule.id} className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-medium">{rule.name}</p>
                  <span className="rounded border border-teal-200 px-2 py-1 text-xs text-teal-800 dark:border-teal-800 dark:text-teal-200">
                    {rule.enabled ? "Enabled" : "Paused"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-neutral-500">
                  {rule.trigger_type} {"->"} {rule.action_type}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
