"use client";

import { useState } from "react";
import { CheckCircle2, Copy, ShieldCheck } from "lucide-react";

import {
  createCryptoInvoice,
  type CryptoInvoice,
  type CryptoVerification,
  verifyCryptoPayment
} from "@/lib/api/billing";
import { workspaceId } from "@/lib/demo-data";

const plans = [
  { name: "Free", price: "$0", points: ["2 wallets", "1 monitor", "10 AI questions", "7-day retention"] },
  { name: "Pro", price: "$49", points: ["10 wallets", "5 monitors", "250 AI questions", "Telegram and Discord"] },
  { name: "Startup", price: "$199", points: ["100 wallets", "25 monitors", "2,000 AI questions", "Advanced automations"] }
];

export function PricingTable() {
  const [invoice, setInvoice] = useState<CryptoInvoice | null>(null);
  const [invoiceStatus, setInvoiceStatus] = useState<string | null>(null);
  const [verification, setVerification] = useState<CryptoVerification | null>(null);
  const [txHash, setTxHash] = useState("0x" + "a".repeat(64));

  async function generateInvoice(plan: "free" | "pro" | "startup") {
    const nextInvoice = await createCryptoInvoice(workspaceId, {
      plan,
      chain: plan === "startup" ? "base" : "polygon",
      asset: "USDC"
    });
    setInvoice(nextInvoice);
    setVerification(null);
    setInvoiceStatus(`Crypto invoice ready for ${plan[0].toUpperCase()}${plan.slice(1)}`);
  }

  async function submitVerification() {
    if (!invoice) {
      return;
    }
    const result = await verifyCryptoPayment(workspaceId, invoice.invoice_id, txHash);
    setVerification(result);
  }

  return (
    <div className="space-y-4">
      {invoiceStatus ? (
        <div className="rounded border border-teal-200 bg-teal-50 p-3 text-sm font-medium text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
          {invoiceStatus}
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className="rounded-lg border border-line bg-panel p-6 shadow-soft dark:border-neutral-800 dark:bg-neutral-950"
          >
            <h2 className="text-lg font-semibold">{plan.name}</h2>
            <div className="mt-3 text-3xl font-semibold">
              {plan.price}
              <span className="text-sm font-normal text-neutral-500"> /mo</span>
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {plan.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => generateInvoice(plan.name.toLowerCase() as "free" | "pro" | "startup")}
              className="mt-6 h-10 w-full rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              aria-label={`Generate ${plan.name} crypto invoice`}
            >
              {plan.name === "Free" ? "Use Free" : "Generate Invoice"}
            </button>
          </article>
        ))}
      </div>
      {invoice ? (
        <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-base font-semibold">Crypto payment invoice</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Send {invoice.amount_due} {invoice.asset} on {invoice.chain} to activate or renew {invoice.plan}.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="text-xs font-medium uppercase text-neutral-500">Receiving address</p>
              <p className="mt-1 break-all font-mono text-sm">{invoice.receiving_address}</p>
            </div>
            <div className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="text-xs font-medium uppercase text-neutral-500">Payment URI</p>
              <p className="mt-1 break-all font-mono text-sm">{invoice.payment_uri}</p>
            </div>
            <div className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="text-xs font-medium uppercase text-neutral-500">Invoice</p>
              <p className="mt-1 font-mono text-sm">{invoice.invoice_id}</p>
            </div>
            <div className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="text-xs font-medium uppercase text-neutral-500">Confirmations</p>
              <p className="mt-1 text-sm">{invoice.confirmations_required} required</p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-3 lg:flex-row">
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(invoice.payment_uri)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded border border-neutral-300 px-4 text-sm font-semibold hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Payment URI
            </button>
            <input
              aria-label="Transaction hash"
              value={txHash}
              onChange={(event) => setTxHash(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded border border-neutral-300 bg-white px-3 font-mono text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
            <button
              type="button"
              onClick={submitVerification}
              className="h-10 rounded bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Verify Payment
            </button>
          </div>
          {verification ? (
            <div className="mt-4 rounded border border-teal-200 bg-teal-50 p-3 text-sm font-medium text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
              {verification.message}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
