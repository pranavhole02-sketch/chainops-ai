import { apiRequest } from "@/lib/api/client";

export type WalletConnector = "browser_wallet" | "wallet_connect";
export type WalletChain = "ethereum" | "polygon" | "base";

export type WalletConnectionChallenge = {
  workspace_id: string;
  address: string;
  connector: WalletConnector;
  message: string;
};

export type VerifiedWallet = {
  id: string;
  workspace_id?: string;
  address: string;
  chain?: WalletChain;
  label?: string;
  connection: {
    verified: boolean;
    connector: WalletConnector;
    custody: "read_only";
    signature_type?: "personal_sign";
  };
};

export function createWalletConnectionChallenge(
  workspaceId: string,
  payload: { address: string; connector: WalletConnector }
): Promise<WalletConnectionChallenge> {
  return apiRequest<WalletConnectionChallenge>(`/workspaces/${workspaceId}/wallet-connections/challenge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export function verifyWalletConnection(
  workspaceId: string,
  payload: {
    address: string;
    chain: WalletChain;
    label: string;
    connector: WalletConnector;
    message: string;
    signature: string;
  }
): Promise<VerifiedWallet> {
  return apiRequest<VerifiedWallet>(`/workspaces/${workspaceId}/wallet-connections/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}
