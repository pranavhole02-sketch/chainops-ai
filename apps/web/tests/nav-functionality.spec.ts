import { expect, test } from "@playwright/test";

const routes = [
  ["Command", "Command Center"],
  ["Wallets", "Wallet Risk Monitor"],
  ["Incidents", "Incident Board"],
  ["Copilot", "AI Copilot"],
  ["Learning", "Learning Lab"],
  ["Alerts", "Alert Rules"],
  ["Automations", "Automation Builder"],
  ["Docs", "Knowledge Base"],
  ["Billing", "Billing"],
  ["Settings", "Workspace Settings"],
  ["Admin", "Admin Diagnostics"]
] as const;

test("sidebar destinations and topbar controls are functional", async ({ page }) => {
  await page.goto("/app/command-center");

  for (const [navLabel, heading] of routes) {
    await page.getByRole("link", { name: new RegExp(navLabel, "i") }).click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }

  await page.getByRole("textbox", { name: "Global search" }).fill("wallet");
  await expect(page.getByRole("link", { name: /Wallet Risk Monitor/i })).toBeVisible();

  await page.getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByText("Notification Center")).toBeVisible();

  await page.getByRole("button", { name: "Theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("secondary nav pages execute their primary actions", async ({ page }) => {
  await page.goto("/app/alerts");
  await page.getByRole("button", { name: "Send Test" }).click();
  await expect(page.getByText("Delivery queued")).toBeVisible();

  await page.goto("/app/automations");
  await page.getByRole("button", { name: "Test Flow" }).click();
  await expect(page.getByText("Flow test completed")).toBeVisible();

  await page.goto("/app/docs");
  await page.getByLabel("Document title").fill("Incident Escalation Runbook");
  await page.getByLabel("Document content").fill("Escalate high severity incidents after 15 minutes.");
  await page.getByRole("button", { name: "Index Document" }).click();
  await expect(page.getByText("Incident Escalation Runbook", { exact: true })).toBeVisible();

  await page.goto("/app/billing");
  await page.getByRole("button", { name: "Generate Pro crypto invoice" }).click();
  await expect(page.getByText("Crypto invoice ready for Pro")).toBeVisible();
  await expect(page.getByText("Receiving address")).toBeVisible();
  await page.getByRole("button", { name: "Verify Payment" }).click();
  await expect(page.getByText("Payment verification submitted")).toBeVisible();

  await page.goto("/app/settings");
  await page.getByRole("button", { name: "Save Settings" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();

  await page.goto("/app/admin");
  await page.getByRole("button", { name: "Refresh Diagnostics" }).click();
  await expect(page.getByText("Diagnostics refreshed")).toBeVisible();
});
