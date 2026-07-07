import { BookOpen } from "lucide-react";

import { AnimatedProgressBar } from "@/components/animated-progress-bar";

export function LearningModuleCard({ title, progress }: { title: string; progress: number }) {
  return (
    <article className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold">{title}</h3>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Lesson, Python concept, quiz, and practical task</p>
        </div>
      </div>
      <div className="mt-4">
        <AnimatedProgressBar value={progress} tone="blue" />
      </div>
    </article>
  );
}

