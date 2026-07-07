"use client";

import { WalletConnectCard } from "@/components/wallet-connect-card";
import { WalletConnectionPanel } from "@/components/wallet-connection-panel";

export function WalletConnectionPanelWithWalletConnect({ workspaceId }: { workspaceId: string }) {
  return (
    <WalletConnectionPanel
      workspaceId={workspaceId}
      walletConnectSlot={(props) => <WalletConnectCard {...props} />}
    />
  );
}
