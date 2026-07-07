"use client";

import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { QrCode, ShieldCheck } from "lucide-react";

import { AppKitProvider } from "@/components/appkit-provider";
import type { WalletChain } from "@/lib/api/wallet-connections";
import type { Eip1193Provider } from "@/lib/web3/wallet-connection";

export function WalletConnectCard({
  chain,
  label,
  loading,
  verify
}: {
  chain: WalletChain;
  label: string;
  loading: boolean;
  verify: (provider: Eip1193Provider, address: string) => Promise<void>;
}) {
  return (
    <AppKitProvider cookies={null}>
      <WalletConnectControls chain={chain} label={label} loading={loading} verify={verify} />
    </AppKitProvider>
  );
}

function WalletConnectControls({
  chain,
  label,
  loading,
  verify
}: {
  chain: WalletChain;
  label: string;
  loading: boolean;
  verify: (provider: Eip1193Provider, address: string) => Promise<void>;
}) {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount({ namespace: "eip155" });
  const { walletProvider } = useAppKitProvider<Eip1193Provider>("eip155");

  return (
    <section className="rounded-lg border border-line bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <QrCode className="h-5 w-5 text-teal-700" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold">WalletConnect</h3>
      <p className="mt-2 text-sm text-neutral-500">Mobile wallets and QR-based connection through Reown AppKit.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => open({ view: "Connect", namespace: "eip155" })}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded border border-neutral-300 px-4 text-sm font-semibold hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          Open QR
        </button>
        <button
          type="button"
          onClick={() => {
            if (walletProvider && address) {
              void verify(walletProvider, address);
            }
          }}
          disabled={loading || !isConnected || !walletProvider || !address || !label.trim() || !chain}
          className="inline-flex h-10 items-center justify-center gap-2 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Verify
        </button>
      </div>
      {address ? <p className="mt-3 truncate font-mono text-xs text-neutral-500">{address}</p> : null}
    </section>
  );
}
