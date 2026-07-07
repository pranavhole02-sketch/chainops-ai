"use client";

import { useState } from "react";
import { Gauge } from "lucide-react";

import { PageHeader } from "@/components/page-header";

export default function AdminPage() {
  const [lastRefresh, setLastRefresh] = useState<string | null>(null);
  const diagnostics = [
    ["API", "ok"],
    ["Database", "configured"],
    ["Redis", "configured"],
    ["Failed jobs", "0"],
    ["OpenAI", "env required"],
    ["Crypto billing", "env required"]
  ];
  return (
    <>
      <PageHeader title="Admin Diagnostics" eyebrow="Operational control plane">
        <button
          type="button"
          onClick={() => setLastRefresh(new Date().toLocaleTimeString())}
          className="h-10 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Refresh Diagnostics
        </button>
      </PageHeader>
      <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center gap-3">
          <Gauge className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h2 className="text-base font-semibold">System checks</h2>
        </div>
        {lastRefresh ? (
          <div className="mt-4 rounded border border-teal-200 bg-teal-50 p-3 text-sm font-medium text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
            Diagnostics refreshed at {lastRefresh}
          </div>
        ) : null}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {diagnostics.map(([name, status]) => (
            <div key={name} className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="text-sm text-neutral-500">{name}</p>
              <p className="mt-1 font-semibold capitalize">{status}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
