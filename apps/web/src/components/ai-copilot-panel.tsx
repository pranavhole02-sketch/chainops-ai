"use client";

import { useState } from "react";
import { Send } from "lucide-react";

import { AiAnswerCard } from "@/components/ai-answer-card";
import { askCopilot } from "@/lib/api/copilot";

export function AiCopilotPanel({ workspaceId }: { workspaceId: string }) {
  const [message, setMessage] = useState("What is the likely root cause?");
  const [answer, setAnswer] = useState(
    "Observed evidence: RPC p95 latency reached 2240 ms and three health checks failed.\n\nAI hypothesis: provider degradation is the likely operational cause."
  );
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    const response = await askCopilot(workspaceId, message);
    setAnswer(response.content);
    setLoading(false);
  }

  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">Copilot</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Evidence-backed incident analysis</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="min-w-0 flex-1 rounded border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-neutral-700 dark:bg-neutral-900"
          aria-label="Copilot question"
        />
        <button
          type="button"
          onClick={submit}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded bg-teal-700 text-white hover:bg-teal-800"
          title="Ask copilot"
          aria-label="Ask copilot"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-4">
        <AiAnswerCard content={loading ? "Generating investigation notes..." : answer} />
      </div>
    </section>
  );
}

