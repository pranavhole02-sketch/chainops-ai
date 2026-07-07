import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@reown/appkit/react", () => ({
  useAppKit: () => ({ open: vi.fn() }),
  useAppKitAccount: () => ({ address: undefined, isConnected: false }),
  useAppKitProvider: () => ({ walletProvider: undefined })
}));

vi.mock("@/components/appkit-provider", () => ({
  AppKitProvider: ({ children }: { children: ReactNode }) => <div data-testid="appkit-provider">{children}</div>
}));

import { WalletConnectCard } from "@/components/wallet-connect-card";

describe("WalletConnectCard", () => {
  it("localizes AppKit provider setup to the WalletConnect UI", () => {
    render(
      <WalletConnectCard
        chain="ethereum"
        label="Primary operations wallet"
        loading={false}
        verify={vi.fn()}
      />
    );

    expect(screen.getByTestId("appkit-provider")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open QR" })).toBeInTheDocument();
  });
});
