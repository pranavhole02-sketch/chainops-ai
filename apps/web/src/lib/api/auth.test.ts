import { afterEach, describe, expect, it, vi } from "vitest";

import { login, logout, signup } from "@/lib/api/auth";

describe("auth api", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs in with credentials included so the api can set the http-only cookie", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ workspace_id: "demo-workspace" }), { status: 200 })
    );

    const result = await login({ email: "operator@example.com", password: "correct horse battery staple" });

    expect(result.workspace_id).toBe("demo-workspace");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/login",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ email: "operator@example.com", password: "correct horse battery staple" })
      })
    );
  });

  it("signs up with credentials included and returns the created workspace", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ workspace_id: "workspace_foundry" }), { status: 200 })
    );

    const result = await signup({
      name: "Operator",
      email: "operator@example.com",
      password: "correct horse battery staple",
      workspace_name: "Foundry"
    });

    expect(result.workspace_id).toBe("workspace_foundry");
  });

  it("logs out with credentials included so the api can clear the cookie", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ message: "Logged out" }), { status: 200 }));

    await logout();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/logout",
      expect.objectContaining({ method: "POST", credentials: "include" })
    );
  });
});
