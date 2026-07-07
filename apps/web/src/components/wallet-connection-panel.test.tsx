import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() })
}));

vi.mock("@reown/appkit/react", () => {
  throw new Error("Reown AppKit hooks should not load when WalletConnect is disabled");
});

describe("WalletConnectionPanel", () => {
  it("renders the disabled WalletConnect state without loading Reown hooks", async () => {
    const { WalletConnectionPanel } = await import("@/components/wallet-connection-panel");

    render(<WalletConnectionPanel workspaceId="demo-workspace" />);

    expect(screen.getByText("WalletConnect unavailable")).toBeInTheDocument();
  });
});
