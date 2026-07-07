"use client";

import { CheckCircle2, PlugZap, QrCode, ShieldCheck, WalletCards } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";

import type { WalletChain } from "@/lib/api/wallet-connections";
import { connectAndVerifyWallet, type Eip1193Provider } from "@/lib/web3/wallet-connection";

type EthereumWindow = Window & {
  ethereum?: Eip1193Provider;
};

type ConnectionStatus = {
  tone: "idle" | "success" | "error";
  message: string;
};

export type WalletConnectSlotProps = {
  chain: WalletChain;
  label: string;
  loading: boolean;
  verify: (provider: Eip1193Provider, address: string) => Promise<void>;
};

export function WalletConnectionPanel({
  workspaceId,
  walletConnectSlot
}: {
  workspaceId: string;
  walletConnectSlot?: (props: WalletConnectSlotProps) => ReactNode;
}) {
  const router = useRouter();
  const [label, setLabel] = useState("Primary operations wallet");
  const [chain, setChain] = useState<WalletChain>("ethereum");
  const [status, setStatus] = useState<ConnectionStatus>({
    tone: "idle",
    message: "No wallet verified yet."
  });
  const [loading, setLoading] = useState(false);

  async function connectBrowserWallet() {
    const provider = (window as EthereumWindow).ethereum;
    if (!provider) {
      setStatus({ tone: "error", message: "No injected wallet provider was found in this browser." });
      return;
    }
    await verifyProvider(provider, "browser_wallet");
  }

  async function verifyProvider(provider: Eip1193Provider, connector: "browser_wallet" | "wallet_connect", address?: string) {
    setLoading(true);
    setStatus({ tone: "idle", message: "Waiting for signature approval." });
    try {
      const wallet = await connectAndVerifyWallet({
        workspaceId,
        label,
        chain,
        connector,
        provider,
        address
      });
      setStatus({
        tone: "success",
        message: `Verified ${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)} for read-only monitoring.`
      });
    } catch {
      setStatus({ tone: "error", message: "Wallet verification did not complete." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-700">Web3 connection</p>
          <h2 className="mt-1 text-xl font-semibold">Verify a wallet</h2>
        </div>
        <button
          type="button"
          onClick={() => router.replace("/app/command-center")}
          className="inline-flex h-10 items-center justify-center rounded border border-neutral-300 px-4 text-sm font-semibold hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          Skip
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_180px]">
        <label className="block text-sm font-medium">
          Wallet label
          <input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            className="mt-1 h-11 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
        <label className="block text-sm font-medium">
          Chain
          <select
            value={chain}
            onChange={(event) => setChain(event.target.value as WalletChain)}
            className="mt-1 h-11 w-full rounded border border-neutral-300 bg-white px-3 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option value="ethereum">Ethereum</option>
            <option value="polygon">Polygon</option>
            <option value="base">Base</option>
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
          <WalletCards className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h3 className="mt-3 text-sm font-semibold">Browser wallet</h3>
          <p className="mt-2 text-sm text-neutral-500">MetaMask, Rabby, Coinbase Wallet, and other injected wallets.</p>
          <button
            type="button"
            onClick={connectBrowserWallet}
            disabled={loading || !label.trim()}
            className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <PlugZap className="h-4 w-4" aria-hidden="true" />
            Sign with browser wallet
          </button>
        </section>

        {walletConnectSlot
          ? walletConnectSlot({
              chain,
              label,
              loading,
              verify: (provider, address) => verifyProvider(provider, "wallet_connect", address)
            })
          : <WalletConnectUnavailableCard />}
      </div>

      <div
        className={`mt-5 flex items-start gap-3 rounded border p-4 text-sm ${
          status.tone === "success"
            ? "border-teal-200 bg-teal-50 text-teal-900"
            : status.tone === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
        }`}
      >
        {status.tone === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> : <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />}
        <span>{status.message}</span>
      </div>

      <button
        type="button"
        onClick={() => router.replace("/app/command-center")}
        disabled={status.tone !== "success"}
        className="mt-5 inline-flex h-10 items-center justify-center rounded bg-neutral-950 px-4 text-sm font-semibold text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-950"
      >
        Finish Setup
      </button>
    </section>
  );
}

function WalletConnectUnavailableCard() {
  return (
    <section className="rounded-lg border border-line bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <QrCode className="h-5 w-5 text-teal-700" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold">WalletConnect</h3>
      <p className="mt-2 text-sm text-neutral-500">QR and mobile wallet connection is not enabled in this environment.</p>
      <button
        type="button"
        disabled
        className="mt-4 inline-flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded border border-neutral-300 px-4 text-sm font-semibold text-neutral-500 dark:border-neutral-700"
      >
        <QrCode className="h-4 w-4" aria-hidden="true" />
        WalletConnect unavailable
      </button>
    </section>
  );
}
