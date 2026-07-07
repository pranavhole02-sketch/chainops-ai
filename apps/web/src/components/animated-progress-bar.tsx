"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

interface AnimatedProgressBarProps {
  value: number;
  tone?: "green" | "amber" | "red" | "blue";
  label?: string;
}

const toneClass = {
  green: "bg-teal-600",
  amber: "bg-amber-500",
  red: "bg-red-600",
  blue: "bg-sky-600"
};

export function AnimatedProgressBar({ value, tone = "green", label }: AnimatedProgressBarProps) {
  const bounded = Math.max(0, Math.min(100, value));
  return (
    <div className="space-y-1">
      {label ? <div className="text-xs font-medium text-neutral-600 dark:text-neutral-300">{label}</div> : null}
      <div className="h-2 w-full overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
        <motion.div
          className={cn("h-full rounded", toneClass[tone])}
          initial={{ width: 0 }}
          animate={{ width: `${bounded}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

