import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { replaceMock, refreshMock, signupMock } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  refreshMock: vi.fn(),
  signupMock: vi.fn()
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
    refresh: refreshMock
  })
}));

vi.mock("@/lib/api/auth", () => ({
  signup: signupMock
}));

import SignupPage from "@/app/signup/page";

describe("SignupPage", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    refreshMock.mockReset();
    signupMock.mockReset();
  });

  it("shows a loader while creating the account and refreshes the app session before onboarding", async () => {
    let resolveSignup: (value: { workspace_id: string }) => void = () => undefined;
    signupMock.mockReturnValue(
      new Promise((resolve) => {
        resolveSignup = resolve;
      })
    );

    render(<SignupPage />);

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Test Operator" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "operator@example.com" } });
    fireEvent.change(screen.getByLabelText("Workspace"), { target: { value: "Foundry Ops" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "correct horse battery staple" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(screen.getByRole("status")).toHaveTextContent("Creating workspace and signing you in");
    expect(screen.getByRole("button", { name: /creating workspace/i })).toBeDisabled();

    resolveSignup({ workspace_id: "workspace_foundry_ops" });

    await waitFor(() => expect(refreshMock).toHaveBeenCalledTimes(1));
    expect(replaceMock).toHaveBeenCalledWith("/app/onboarding?workspaceId=workspace_foundry_ops");
  });
});
