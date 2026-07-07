import { Activity } from "lucide-react";

import { cn } from "@/lib/utils";

interface LiveStatusIndicatorProps {
  live: boolean;
}

export function LiveStatusIndicator({ live }: LiveStatusIndicatorProps) {
  return (
    <div
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded border px-3 text-sm font-medium",
        live
          ? "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
      )}
    >
      <Activity className="h-4 w-4" aria-hidden="true" />
      {live ? "Live" : "Delayed"}
    </div>
  );
}

