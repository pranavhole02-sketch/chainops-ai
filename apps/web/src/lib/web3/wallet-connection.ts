import {
  createWalletConnectionChallenge,
  type VerifiedWallet,
  verifyWalletConnection,
  type WalletChain,
  type WalletConnector
} from "@/lib/api/wallet-connections";

export type Eip1193Provider = {
  request<TResponse>(args: { method: string; params?: unknown[] }): Promise<TResponse>;
};

export type WalletConnectionInput = {
  workspaceId: string;
  label: string;
  chain: WalletChain;
  connector: WalletConnector;
  provider: Eip1193Provider;
  address?: string;
};

export function textToHex(value: string): string {
  return `0x${Array.from(new TextEncoder().encode(value))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

export async function connectAndVerifyWallet(input: WalletConnectionInput): Promise<VerifiedWallet> {
  const address = input.address ?? (await requestPrimaryAccount(input.provider));
  const challenge = await createWalletConnectionChallenge(input.workspaceId, {
    address,
    connector: input.connector
  });
  const signature = await input.provider.request<string>({
    method: "personal_sign",
    params: [textToHex(challenge.message), address]
  });
  return verifyWalletConnection(input.workspaceId, {
    address,
    chain: input.chain,
    label: input.label,
    connector: input.connector,
    message: challenge.message,
    signature
  });
}

async function requestPrimaryAccount(provider: Eip1193Provider): Promise<string> {
  const accounts = await provider.request<string[]>({ method: "eth_requestAccounts" });
  const address = accounts[0];
  if (!address) {
    throw new Error("No wallet account was returned");
  }
  return address;
}
