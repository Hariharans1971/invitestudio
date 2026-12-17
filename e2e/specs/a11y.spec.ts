import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { apiSetup } from "../helpers";

/**
 * Accessibility gates (axe-core). Guest and editor surfaces are the priority:
 * elderly guests on modest phones must be able to use them.
 */

let setup: Awaited<ReturnType<typeof apiSetup>>;

test.beforeAll(async () => {
  setup = await apiSetup(`a11y-${Date.now()}@example.com`);
});

const routes = ["/", "/features", "/showcase", "/how-it-works", "/pricing", "/faq", "/support", "/legal", "/auth"];

for (const route of routes) {
  test(`axe: ${route} has no serious/critical violations`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    if (route === "/") {
      const enterBtn = page.getByRole("button", { name: /Open the doors/i });
      if (await enterBtn.isVisible()) {
        await enterBtn.click();
        await expect(enterBtn).toBeHidden({ timeout: 5_000 });
      }
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length} nodes`)).toEqual([]);
  });
}

test("axe: guest invitation + RSVP have no serious/critical violations", async ({ page }) => {
  await page.goto(`/i/${setup.slug}`);
  // Under reduced motion the invitation opens automatically; otherwise open it.
  const openBtn = page.getByRole("button", { name: /Open invitation envelope/i });
  await openBtn.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
  if (await openBtn.isVisible()) {
    await openBtn.click();
  }
  await page.waitForLoadState("networkidle");
  let results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id),
  ).toEqual([]);

  await page.locator(`a[href="/i/${setup.slug}/rsvp"]`).click();
  await page.waitForLoadState("networkidle");
  results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id),
  ).toEqual([]);
});

test("keyboard: guest can open the invitation and reach the RSVP form", async ({ page }) => {
  await page.goto(`/i/${setup.slug}`);
  // Under reduced motion the invitation opens automatically; otherwise open via keyboard.
  const openBtn = page.getByRole("button", { name: /Open invitation envelope/i });
  await openBtn.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
  if (await openBtn.isVisible()) {
    await openBtn.focus();
    await page.keyboard.press("Enter");
  }
  const rsvp = page.locator(`a[href="/i/${setup.slug}/rsvp"]`);
  await rsvp.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radio", { name: "Just me" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send response" })).toBeVisible();
});
