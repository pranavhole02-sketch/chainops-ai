import { apiGet, apiPost } from "@/lib/api/client";

export interface CryptoInvoice {
  invoice_id: string;
  workspace_id: string;
  payment_method: "crypto";
  plan: "free" | "pro" | "startup";
  chain: "ethereum" | "polygon" | "base";
  chain_id: number;
  asset: "USDC" | "USDT" | "ETH";
  amount_due: string;
  receiving_address: string;
  payment_uri: string;
  status: "pending" | "confirming" | "paid" | "expired";
  confirmations_required: number;
  expires_at: string;
}

export interface CryptoVerification {
  invoice_id: string;
  tx_hash: string;
  status: "confirming" | "paid";
  confirmations: number;
  confirmations_required: number;
  message: string;
}

export function getSubscription(workspaceId: string) {
  return apiGet(`/workspaces/${workspaceId}/billing/subscription`, {
    workspace_id: workspaceId,
    payment_method: "crypto",
    plan: "pro",
    status: "active",
    renewal_asset: "USDC",
    renewal_chain: "polygon",
    current_period_end: null
  });
}

export function createCryptoInvoice(
  workspaceId: string,
  payload: { plan: "free" | "pro" | "startup"; chain: "ethereum" | "polygon" | "base"; asset: "USDC" | "USDT" | "ETH" }
) {
  const chainId = payload.chain === "base" ? 8453 : payload.chain === "polygon" ? 137 : 1;
  const receivingAddress =
    payload.chain === "base"
      ? "0x27b1fdb04752bbc536007a920d24acb045561c26"
      : payload.chain === "ethereum"
        ? "0x52908400098527886E0F7030069857D2E4169EE7"
        : "0xde709f2102306220921060314715629080e2fb77";
  const amountDue = payload.plan === "startup" ? "199.00" : payload.plan === "pro" ? "49.00" : "0.00";
  const invoiceId = `crypto_inv_demo_${payload.plan}`;

  return apiPost<CryptoInvoice, typeof payload>(`/workspaces/${workspaceId}/billing/crypto-invoices`, payload, {
    invoice_id: invoiceId,
    workspace_id: workspaceId,
    payment_method: "crypto",
    plan: payload.plan,
    chain: payload.chain,
    chain_id: chainId,
    asset: payload.asset,
    amount_due: amountDue,
    receiving_address: receivingAddress,
    payment_uri: `ethereum:${receivingAddress}@${chainId}?asset=${payload.asset}&amount=${amountDue}&invoice=${invoiceId}`,
    status: "pending",
    confirmations_required: payload.chain === "ethereum" ? 12 : 6,
    expires_at: new Date(Date.now() + 30 * 60_000).toISOString()
  });
}

export function verifyCryptoPayment(workspaceId: string, invoiceId: string, txHash: string) {
  return apiPost<CryptoVerification, { tx_hash: string }>(
    `/workspaces/${workspaceId}/billing/crypto-invoices/${invoiceId}/verify-payment`,
    { tx_hash: txHash },
    {
      invoice_id: invoiceId,
      tx_hash: txHash,
      status: "confirming",
      confirmations: 1,
      confirmations_required: 6,
      message: "Payment verification submitted. Final status updates after required confirmations."
    }
  );
}
