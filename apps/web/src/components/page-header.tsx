import type { ReactNode } from "react";

export function PageHeader({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="text-sm font-medium text-teal-700 dark:text-teal-300">{eyebrow}</p> : null}
        <h1 className="mt-1 break-words text-2xl font-semibold md:text-3xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

