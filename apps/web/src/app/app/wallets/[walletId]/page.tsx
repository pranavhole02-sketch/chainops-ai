import { PageHeader } from "@/components/page-header";
import { RiskMeter } from "@/components/risk-meter";
import { TokenHoldingsTable } from "@/components/token-holdings-table";
import { getWallet, getWalletRisk } from "@/lib/api/wallets";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function WalletDetailPage({ params }: { params: Promise<{ walletId: string }> }) {
  const { walletId } = await params;
  const workspaceId = await getActiveWorkspaceId();
  const [wallet, risk] = await Promise.all([getWallet(workspaceId, walletId), getWalletRisk(workspaceId, walletId)]);
  return (
    <>
      <PageHeader title={wallet.label} eyebrow={`${wallet.chain} wallet`} />
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <RiskMeter risk={risk} />
        <TokenHoldingsTable />
      </div>
    </>
  );
}
