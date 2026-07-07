import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/types";

const severityClass: Record<RiskLevel, string> = {
  low: "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200",
  medium: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
  high: "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200",
  critical: "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
};

export function IncidentSeverityBadge({ severity }: { severity: RiskLevel }) {
  return (
    <span className={cn("inline-flex h-7 items-center rounded border px-2 text-xs font-semibold capitalize", severityClass[severity])}>
      {severity}
    </span>
  );
}

