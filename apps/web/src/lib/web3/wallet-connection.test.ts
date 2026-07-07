import { afterEach, describe, expect, it, vi } from "vitest";

import { connectAndVerifyWallet, textToHex } from "@/lib/web3/wallet-connection";

describe("wallet connection", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("encodes wallet challenge text as hex for personal_sign", () => {
    expect(textToHex("read-only")).toBe("0x726561642d6f6e6c79");
  });

  it("requests accounts, signs a read-only challenge, and verifies it with the api", async () => {
    const provider = {
      request: vi
        .fn()
        .mockResolvedValueOnce(["0x52908400098527886E0F7030069857D2E4169EE7"])
        .mockResolvedValueOnce("0xsigned")
    };
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            message:
              "ChainOps AI wallet connection\nWorkspace: demo-workspace\nAddress: 0x52908400098527886E0F7030069857D2E4169EE7\nPurpose: read-only monitoring"
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "wallet_e4169ee7",
            address: "0x52908400098527886E0F7030069857D2E4169EE7",
            connection: { verified: true, connector: "browser_wallet", custody: "read_only" }
          }),
          { status: 200 }
        )
      );

    const wallet = await connectAndVerifyWallet({
      workspaceId: "demo-workspace",
      label: "Treasury",
      chain: "ethereum",
      connector: "browser_wallet",
      provider
    });

    expect(wallet.connection.verified).toBe(true);
    expect(provider.request).toHaveBeenNthCalledWith(1, { method: "eth_requestAccounts" });
    expect(provider.request).toHaveBeenNthCalledWith(2, {
      method: "personal_sign",
      params: [
        textToHex(
          "ChainOps AI wallet connection\nWorkspace: demo-workspace\nAddress: 0x52908400098527886E0F7030069857D2E4169EE7\nPurpose: read-only monitoring"
        ),
        "0x52908400098527886E0F7030069857D2E4169EE7"
      ]
    });
    expect(fetchMock).toHaveBeenLastCalledWith(
      "http://localhost:8000/api/v1/workspaces/demo-workspace/wallet-connections/verify",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: expect.stringContaining("0xsigned")
      })
    );
  });
});
