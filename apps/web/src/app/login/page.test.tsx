import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { loginMock, replaceMock, refreshMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  replaceMock: vi.fn(),
  refreshMock: vi.fn()
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
    refresh: refreshMock
  })
}));

vi.mock("@/lib/api/auth", () => ({
  login: loginMock
}));

import LoginPage from "@/app/login/page";

describe("LoginPage", () => {
  beforeEach(() => {
    loginMock.mockReset();
    replaceMock.mockReset();
    refreshMock.mockReset();
    window.history.replaceState(null, "", "/login");
  });

  it("shows a loader while signing in and refreshes the app session before redirecting", async () => {
    let resolveLogin: (value: { workspace_id: string }) => void = () => undefined;
    loginMock.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "operator@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "correct horse battery staple" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByRole("status")).toHaveTextContent("Signing in");
    expect(screen.getByRole("button", { name: /signing in/i })).toBeDisabled();

    resolveLogin({ workspace_id: "demo-workspace" });

    await waitFor(() => expect(refreshMock).toHaveBeenCalledTimes(1));
    expect(replaceMock).toHaveBeenCalledWith("/app/command-center");
  });
});
