import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/web3/appkit-config", () => {
  throw new Error("AppKit config should not load when WalletConnect is disabled");
});

describe("Web3Provider", () => {
  it("renders children without loading AppKit when WalletConnect is disabled", async () => {
    const { Web3Provider } = await import("@/components/web3-provider");

    render(<Web3Provider cookies={null}>App shell</Web3Provider>);

    expect(screen.getByText("App shell")).toBeInTheDocument();
  });
});
