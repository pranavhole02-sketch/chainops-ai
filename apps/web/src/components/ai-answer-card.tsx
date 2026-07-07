import { Sparkles } from "lucide-react";

export function AiAnswerCard({ content }: { content: string }) {
  return (
    <div className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
      <div className="mb-2 flex items-center gap-2 font-semibold">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        AI investigation
      </div>
      <p className="whitespace-pre-line leading-6">{content}</p>
    </div>
  );
}

