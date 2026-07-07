import { apiGet } from "@/lib/api/client";
import { wallets } from "@/lib/demo-data";
import type { RiskSummary, WalletSummary } from "@/lib/types";

export function getWallets(workspaceId: string) {
  return apiGet<WalletSummary[]>(`/workspaces/${workspaceId}/wallets`, wallets);
}

export function getWallet(workspaceId: string, walletId: string) {
  return apiGet<WalletSummary>(
    `/workspaces/${workspaceId}/wallets/${walletId}`,
    wallets.find((wallet) => wallet.id === walletId) ?? wallets[0]
  );
}

export function getWalletRisk(workspaceId: string, walletId: string) {
  return apiGet<RiskSummary>(`/workspaces/${workspaceId}/wallets/${walletId}/risk`, {
    score: 74,
    level: "high",
    reasons: [
      "68 percent of value is concentrated in one token.",
      "3 large outgoing transfers happened in the last 24 hours.",
      "RPC latency is above 2 seconds."
    ]
  });
}

