import { ShieldCheck } from "lucide-react";

import { AnimatedProgressBar } from "@/components/animated-progress-bar";

export function HealthScoreCard({ score }: { score: number }) {
  const tone = score >= 85 ? "green" : score >= 65 ? "amber" : "red";
  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Operational health</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-4xl font-semibold tabular-nums">{score}</span>
            <span className="pb-1 text-sm text-neutral-500">/ 100</span>
          </div>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded border border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-5">
        <AnimatedProgressBar value={score} tone={tone} label="Weighted API, RPC, worker, wallet, and alert status" />
      </div>
    </section>
  );
}

