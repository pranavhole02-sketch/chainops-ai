import { cookieStorage, createStorage } from "@wagmi/core";
import { createAppKit } from "@reown/appkit/react";
import { base, mainnet, polygon } from "@reown/appkit/networks";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";

import { reownProjectId } from "@/lib/web3/wallet-connect-env";

export const appKitNetworks: [AppKitNetwork, ...AppKitNetwork[]] = [mainnet, polygon, base];

export const wagmiAdapter = reownProjectId
  ? new WagmiAdapter({
      storage: createStorage({ storage: cookieStorage }),
      ssr: true,
      projectId: reownProjectId,
      networks: appKitNetworks
    })
  : null;

if (reownProjectId && wagmiAdapter) {
  createAppKit({
    adapters: [wagmiAdapter],
    projectId: reownProjectId,
    networks: appKitNetworks,
    defaultNetwork: mainnet,
    metadata: {
      name: "ChainOps AI",
      description: "Web3 operations monitoring with read-only wallet verification",
      url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      icons: []
    },
    features: {
      analytics: false,
      email: false,
      socials: false
    }
  });
}
