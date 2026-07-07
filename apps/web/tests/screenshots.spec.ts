import { expect, test } from "@playwright/test";
import path from "node:path";

const screenshotDir = path.resolve(__dirname, "../../../screenshots");

test("captures production dashboard screenshots", async ({ page }) => {
  await page.goto("/app/command-center");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await page.screenshot({ path: path.join(screenshotDir, "command-center.png"), fullPage: true });

  await page.goto("/app/wallets");
  await expect(page.getByRole("heading", { name: "Wallet Risk Monitor" })).toBeVisible();
  await page.screenshot({ path: path.join(screenshotDir, "wallets.png"), fullPage: true });

  await page.goto("/app/incidents/incident_rpc_latency");
  await expect(page.getByRole("heading", { name: "Ethereum RPC latency above threshold" })).toBeVisible();
  await page.screenshot({ path: path.join(screenshotDir, "incident-detail.png"), fullPage: true });

  await page.goto("/app/copilot");
  await expect(page.getByRole("heading", { name: "AI Copilot" })).toBeVisible();
  await page.screenshot({ path: path.join(screenshotDir, "copilot.png"), fullPage: true });

  await page.goto("/app/billing");
  await page.getByRole("button", { name: "Generate Pro crypto invoice" }).click();
  await expect(page.getByText("Crypto invoice ready for Pro")).toBeVisible();
  await page.screenshot({ path: path.join(screenshotDir, "billing.png"), fullPage: true });
});
