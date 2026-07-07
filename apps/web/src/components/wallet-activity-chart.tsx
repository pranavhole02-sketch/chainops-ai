"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { MetricPoint } from "@/lib/types";

export function WalletActivityChart({ data }: { data: MetricPoint[] }) {
  return (
    <section className="h-[320px] rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">Health and latency</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Live operational signals</p>
        </div>
      </div>
      <div className="h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d7dde5" />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Area type="monotone" dataKey="health" stroke="#0f766e" fill="#99f6e4" strokeWidth={2} />
            <Area type="monotone" dataKey="latency" stroke="#d97706" fill="#fde68a" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

