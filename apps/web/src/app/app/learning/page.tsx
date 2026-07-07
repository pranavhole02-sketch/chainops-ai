import { LearningModuleCard } from "@/components/learning-module-card";
import { PageHeader } from "@/components/page-header";
import { getLearning } from "@/lib/api/learning";
import { workspaceId } from "@/lib/demo-data";

export default async function LearningPage() {
  const learning = await getLearning(workspaceId);
  return (
    <>
      <PageHeader title="Learning Lab" eyebrow="Production AI concepts" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {learning.modules.map((module: { slug: string; title: string; progress: number }) => (
          <LearningModuleCard key={module.slug} title={module.title} progress={module.progress} />
        ))}
      </div>
    </>
  );
}

