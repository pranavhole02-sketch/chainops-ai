import { AlertTriangle } from "lucide-react";

import { AnimatedProgressBar } from "@/components/animated-progress-bar";
import type { RiskSummary } from "@/lib/types";

export function RiskMeter({ risk }: { risk: RiskSummary }) {
  const tone = risk.score >= 81 ? "red" : risk.score >= 61 ? "amber" : "green";
  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Wallet risk</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-4xl font-semibold tabular-nums">{risk.score}</span>
            <span className="pb-1 text-sm capitalize text-neutral-500">{risk.level}</span>
          </div>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-5">
        <AnimatedProgressBar value={risk.score} tone={tone} label="Composite treasury exposure score" />
      </div>
      <ul className="mt-4 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
        {risk.reasons.slice(0, 3).map((reason) => (
          <li key={reason} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            <span>{reason}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

