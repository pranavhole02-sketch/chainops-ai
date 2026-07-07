import { CheckCircle2, Clock3, FileText } from "lucide-react";

const timeline = [
  { icon: Clock3, label: "Incident opened", detail: "RPC latency stayed above threshold for 5 minutes." },
  { icon: FileText, label: "Evidence attached", detail: "Health checks, queue depth, and provider errors correlated." },
  { icon: CheckCircle2, label: "Runbook drafted", detail: "Failover checklist is ready for approval." }
];

export function IncidentTimeline() {
  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-base font-semibold">Incident timeline</h2>
      <div className="mt-5 space-y-4">
        {timeline.map((item) => (
          <div key={item.label} className="grid grid-cols-[32px_1fr] gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
              <item.icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium">{item.label}</p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

