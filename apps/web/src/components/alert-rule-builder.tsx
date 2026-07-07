"use client";

import { useState } from "react";
import { BellRing, Send } from "lucide-react";

export function AlertRuleBuilder() {
  const [signal, setSignal] = useState("RPC latency");
  const [threshold, setThreshold] = useState("2000 ms");
  const [status, setStatus] = useState<string | null>(null);

  function sendTest() {
    setStatus(`Delivery queued for ${signal} above ${threshold}`);
  }

  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center gap-3">
        <BellRing className="h-5 w-5 text-amber-600" aria-hidden="true" />
        <h2 className="text-base font-semibold">Alert rule</h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          <span className="font-medium">Signal</span>
          <select
            value={signal}
            onChange={(event) => setSignal(event.target.value)}
            className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option>RPC latency</option>
            <option>Wallet transfer value</option>
            <option>AI service errors</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="font-medium">Threshold</span>
          <input
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
            className="mt-1 h-10 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
      </div>
      <button
        type="button"
        onClick={sendTest}
        className="mt-4 inline-flex h-10 items-center gap-2 rounded bg-amber-600 px-4 text-sm font-semibold text-white hover:bg-amber-700"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        Send Test
      </button>
      {status ? (
        <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          {status}
        </div>
      ) : null}
    </section>
  );
}
