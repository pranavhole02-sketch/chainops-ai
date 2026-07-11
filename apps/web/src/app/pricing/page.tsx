import Link from "next/link";

import { PricingTable } from "@/components/pricing-table";
import { fallbackWorkspaceId } from "@/lib/workspace";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fb] px-4 py-10 dark:bg-neutral-950">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-700 dark:text-teal-300">ChainOps AI</p>
            <h1 className="mt-1 text-3xl font-semibold">Pricing</h1>
          </div>
          <Link href="/app/command-center" className="rounded bg-teal-700 px-4 py-2 text-sm font-semibold text-white">
            Open App
          </Link>
        </div>
        <PricingTable workspaceId={fallbackWorkspaceId} />
      </div>
    </main>
  );
}
