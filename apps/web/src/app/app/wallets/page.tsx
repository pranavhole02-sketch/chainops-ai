import Link from "next/link";

import { IncidentSeverityBadge } from "@/components/incident-severity-badge";
import { PageHeader } from "@/components/page-header";
import { getWallets } from "@/lib/api/wallets";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function WalletsPage() {
  const workspaceId = await getActiveWorkspaceId();
  const wallets = await getWallets(workspaceId);
  return (
    <>
      <PageHeader title="Wallet Risk Monitor" eyebrow="Read-only EVM monitoring" />
      <div className="grid gap-4 xl:grid-cols-2">
        {wallets.map((wallet) => (
          <Link key={wallet.id} href={`/app/wallets/${wallet.id}`} className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold">{wallet.label}</h2>
                <p className="mt-1 truncate font-mono text-xs text-neutral-500">{wallet.address}</p>
              </div>
              <IncidentSeverityBadge severity={wallet.risk_level} />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
              <div><p className="text-neutral-500">Chain</p><p className="font-medium capitalize">{wallet.chain}</p></div>
              <div><p className="text-neutral-500">Risk</p><p className="font-medium tabular-nums">{wallet.risk_score}</p></div>
              <div><p className="text-neutral-500">Status</p><p className="font-medium">Synced</p></div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
