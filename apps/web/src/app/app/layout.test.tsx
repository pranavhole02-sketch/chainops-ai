import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: async () => new Headers()
}));

vi.mock("@/components/app-sidebar", () => ({
  AppSidebar: () => <aside>Sidebar</aside>
}));

vi.mock("@/components/app-topbar", () => ({
  AppTopbar: () => <header>Topbar</header>
}));

const { MockWeb3Provider } = vi.hoisted(() => ({
  MockWeb3Provider: ({ children }: { children: ReactNode }) => children
}));

vi.mock("@/components/web3-provider", () => ({
  Web3Provider: MockWeb3Provider
}));

import ProductLayout from "@/app/app/layout";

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

describe("ProductLayout", () => {
  it("does not initialize the web3 provider around authenticated app pages by default", async () => {
    const layout = await ProductLayout({ children: <main>Authenticated app page</main> });

    expect(hasElementType(layout, "main")).toBe(true);
    expect(hasElementType(layout, MockWeb3Provider)).toBe(false);
  });
});
