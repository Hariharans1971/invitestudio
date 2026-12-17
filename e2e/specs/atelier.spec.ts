import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("NFR-A11Y-002: WebGL failure retains keyboard opening and return", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      return type.includes("webgl") ? null : original.call(this, type, ...args);
    } as typeof original;
  });
  await page.goto("/");
  const enterBtn = page.getByRole("button", { name: /Open the doors/i });
  await enterBtn.waitFor({ state: "visible", timeout: 5_000 }).catch(() => {});
  if (await enterBtn.isVisible()) {
    await enterBtn.click();
    await expect(enterBtn).toBeHidden({ timeout: 5_000 });
  }
  const envelope = page.getByRole("button", { name: /Open invitation envelope/ });
  await envelope.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: /Close invitation envelope/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Fold & return" }).click();
  await expect(envelope).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".invitation-stage canvas")).toHaveCount(0);
});

test("mobile menu supports Escape; sample edits update their previews", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 851 });
  await page.goto("/");
  const enterBtn = page.getByRole("button", { name: /Open the doors/i });
  await enterBtn.waitFor({ state: "visible", timeout: 5_000 }).catch(() => {});
  if (await enterBtn.isVisible()) {
    await enterBtn.click();
    await expect(enterBtn).toBeHidden({ timeout: 5_000 });
  }
  const menu = page.getByRole("button", { name: "Menu +" });
  await menu.click();
  await expect(page.getByRole("navigation", { name: "Mobile", exact: true })).toBeVisible();
  await page.getByRole("navigation", { name: "Mobile", exact: true }).getByText("Sign in").focus();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await page.getByLabel("Names on the invitation").fill("Meena & Arjun");
  await expect(page.locator(".demo-names")).toHaveText("Meena & Arjun");
  await page.getByLabel("People attending the muhurtham").fill("8");
  await expect(page.locator("output")).toContainText("8 people");
  const violations = (await new AxeBuilder({ page }).analyze()).violations.filter(v => ["serious", "critical"].includes(v.impact || ""));
  expect(violations.map(v => v.id)).toEqual([]);
});

test("static narrative and navigation remain visible without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Two languages.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore design showcase/i })).toBeVisible();
  await context.close();
});
