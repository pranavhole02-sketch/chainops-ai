"use client";

import type { ReactNode } from "react";
import { lazy, Suspense } from "react";

import { walletConnectEnabled } from "@/lib/web3/wallet-connect-env";

const AppKitProvider = lazy(() =>
  import("@/components/appkit-provider").then((module) => ({ default: module.AppKitProvider }))
);

export function Web3Provider({ children, cookies }: { children: ReactNode; cookies: string | null }) {
  if (!walletConnectEnabled) {
    return <>{children}</>;
  }

  return (
    <Suspense fallback={<>{children}</>}>
      <AppKitProvider cookies={cookies}>{children}</AppKitProvider>
    </Suspense>
  );
}
