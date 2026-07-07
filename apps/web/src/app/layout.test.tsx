import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: async () => new Headers()
}));

const { MockWeb3Provider } = vi.hoisted(() => ({
  MockWeb3Provider: ({ children }: { children: ReactNode }) => children
}));

vi.mock("@/components/web3-provider", () => ({
  Web3Provider: MockWeb3Provider
}));

import RootLayout from "@/app/layout";

function hasElementType(node: ReactNode, type: unknown): boolean {
  if (!isValidElement(node)) {
    return false;
  }

  if (node.type === type) {
    return true;
  }

  return Children.toArray((node as ReactElement<{ children?: ReactNode }>).props.children).some((child) =>
    hasElementType(child, type)
  );
}

describe("RootLayout", () => {
  it("does not initialize the web3 provider around public pages", async () => {
    const layout = await RootLayout({ children: <main>Public auth page</main> });

    expect(hasElementType(layout, "main")).toBe(true);
    expect(hasElementType(layout, MockWeb3Provider)).toBe(false);
  });
});
