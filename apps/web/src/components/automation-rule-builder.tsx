"use client";

import { useState } from "react";
import { GitBranch, Play } from "lucide-react";

export function AutomationRuleBuilder() {
  const [trigger, setTrigger] = useState("Incident opened");
  const [action, setAction] = useState("Draft AI summary");
  const [status, setStatus] = useState<string | null>(null);

  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center gap-3">
        <GitBranch className="h-5 w-5 text-sky-700" aria-hidden="true" />
        <h2 className="text-base font-semibold">Automation</h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          <span className="font-medium">Trigger</span>
          <select
            value={trigger}
            onChange={(event) => setTrigger(event.target.value)}
            className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option>Incident opened</option>
            <option>Wallet risk high</option>
            <option>Document indexed</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="font-medium">Action</span>
          <select
            value={action}
            onChange={(event) => setAction(event.target.value)}
            className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option>Draft AI summary</option>
            <option>Create incident</option>
            <option>Queue approval</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        onClick={() => setStatus(`Flow test completed: ${trigger} triggers ${action}`)}
        className="mt-4 inline-flex h-10 items-center gap-2 rounded bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
      >
        <Play className="h-4 w-4" aria-hidden="true" />
        Test Flow
      </button>
      {status ? (
        <div className="mt-4 rounded border border-sky-200 bg-sky-50 p-3 text-sm font-medium text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100">
          {status}
        </div>
      ) : null}
    </section>
  );
}
